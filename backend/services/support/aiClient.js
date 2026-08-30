// 呼叫獨立 ai-service（LangChain v1 agent）的 thin HTTP client。
// backend 只負責 auth / 持久化 / 限流；實際的 RAG + agent 推論在 ai-service。
const config = require("../../config");
const appError = require("../../utils/appError");

const aiConfig = config.get("ai");

const SERVICE_UNAVAILABLE = "AI 客服暫時無法回應，請稍後再試";

const aiClient = {
  /**
   * @param {{ authToken?: string|null, history?: Array, userMessage: string, toolsEnabled?: boolean }} params
   * @returns {Promise<{ content: string, toolsUsed: string[], ragUsed: boolean, usage: object|null }>}
   */
  async generate({ authToken = null, history = [], userMessage, toolsEnabled = false }) {
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      aiConfig.aiServiceTimeoutMs,
    );

    let res;
    try {
      res = await fetch(`${aiConfig.aiServiceUrl}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Internal-Token": aiConfig.aiServiceToken,
        },
        body: JSON.stringify({
          userMessage,
          history,
          toolsEnabled,
          authToken: authToken || null,
        }),
        signal: controller.signal,
      });
    } catch (err) {
      console.error("[support] ai-service 連線失敗:", err?.message || err);
      throw appError(503, SERVICE_UNAVAILABLE);
    } finally {
      clearTimeout(timer);
    }

    let body = {};
    try {
      body = await res.json();
    } catch {
      /* ignore */
    }

    if (!res.ok) {
      console.error(
        "[support] ai-service 回應",
        res.status,
        body?.error || "",
      );
      throw appError(503, SERVICE_UNAVAILABLE);
    }

    if (!body || typeof body.reply !== "string" || !body.reply.trim()) {
      throw appError(503, SERVICE_UNAVAILABLE);
    }

    return {
      content: body.reply.trim(),
      toolsUsed: Array.isArray(body.toolsUsed) ? body.toolsUsed : [],
      ragUsed: Boolean(body.ragUsed),
      usage: body.usage || null,
    };
  },
};

module.exports = aiClient;
