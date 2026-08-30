import { createAgent } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";
import config from "./config.js";
import { publicTools } from "./tools/publicTools.js";
import { personalTools } from "./tools/personalTools.js";
import { retriever } from "./rag/retriever.js";
import { buildSystemMessage, normalizeHistory } from "./prompt.js";

const contextSchema = z.object({
  authToken: z.string().nullable().optional(),
});

function makeModel() {
  return new ChatOpenAI({
    model: config.chatModel,
    temperature: config.temperature,
    maxTokens: config.maxTokens,
    timeout: config.requestTimeoutMs,
    maxRetries: 1,
    apiKey: config.openaiApiKey,
  });
}

// 建兩個 agent：訪客只有公開工具，會員多了本人資料工具。
const guestAgent = createAgent({
  model: makeModel(),
  tools: publicTools,
  contextSchema,
});

const memberAgent = createAgent({
  model: makeModel(),
  tools: [...publicTools, ...personalTools],
  contextSchema,
});

// LangGraph 遞迴上限：一輪 = model 節點 + tools 節點，再加收尾餘裕
const recursionLimit = 2 * config.toolMaxRounds + 3;

function collectToolsUsed(messages) {
  const names = [];
  for (const m of messages) {
    for (const tc of m?.tool_calls || []) {
      if (tc?.name) names.push(tc.name);
    }
  }
  return [...new Set(names)];
}

function collectUsage(messages) {
  let total = 0;
  let seen = false;
  for (const m of messages) {
    const u = m?.usage_metadata;
    if (u?.total_tokens != null) {
      total += u.total_tokens;
      seen = true;
    }
  }
  return seen ? { total_tokens: total } : null;
}

/**
 * 跑一次 AI 客服對話：RAG 檢索 → LangChain agent（工具迴圈由 LangGraph 處理）→ 最終文字。
 * @param {{ authToken?: string|null, history?: Array, userMessage: string, toolsEnabled?: boolean }} params
 * @returns {Promise<{ reply: string, toolsUsed: string[], ragUsed: boolean, usage: object|null }>}
 */
export async function generate({
  authToken = null,
  history = [],
  userMessage,
  toolsEnabled = false,
}) {
  // 1. RAG：取回相關知識片段（失敗則空陣列，prompt 會 fallback 完整 FAQ）
  let retrievedContext = [];
  try {
    if (await retriever.isAvailable()) {
      retrievedContext = await retriever.search(userMessage);
    }
  } catch {
    retrievedContext = [];
  }

  const systemMessage = buildSystemMessage({ retrievedContext, toolsEnabled });
  const messages = [
    { role: "system", content: systemMessage },
    ...normalizeHistory(history),
    { role: "user", content: userMessage },
  ];

  const agent = toolsEnabled ? memberAgent : guestAgent;

  const result = await agent.invoke(
    { messages },
    { context: { authToken }, recursionLimit },
  );

  const out = result?.messages || [];
  const last = out[out.length - 1];
  const reply =
    typeof last?.content === "string"
      ? last.content.trim()
      : Array.isArray(last?.content)
        ? last.content
            .map((p) => (typeof p === "string" ? p : p?.text || ""))
            .join("")
            .trim()
        : "";

  if (!reply) {
    const err = new Error("agent 未產生文字回覆");
    err.status = 503;
    throw err;
  }

  return {
    reply,
    toolsUsed: collectToolsUsed(out),
    ragUsed: retrievedContext.length > 0,
    usage: collectUsage(out),
  };
}
