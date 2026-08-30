import "dotenv/config";

// AI 推論服務設定。OpenAI API Key 只從環境變數讀，不提供預設值。
const config = {
  port: Number(process.env.PORT || 8090),

  // backend 呼叫本服務時必須帶的內部共用密鑰（X-Internal-Token）
  internalToken: process.env.AI_SERVICE_TOKEN || "",

  // 工具轉呼叫 backend REST API 的 base URL（例：http://backend:8080/api）
  backendApiUrl: (
    process.env.BACKEND_API_URL || "http://127.0.0.1:8080/api"
  ).replace(/\/+$/, ""),

  openaiApiKey: process.env.OPENAI_API_KEY || "",

  // ── LLM ──
  chatModel: process.env.AI_CHAT_MODEL || "gpt-4o-mini",
  temperature: Number(process.env.AI_TEMPERATURE || 0.3),
  maxTokens: Number(process.env.AI_MAX_TOKENS || 500),
  requestTimeoutMs: Number(process.env.AI_REQUEST_TIMEOUT_MS || 20000),

  // 帶入模型的最近歷史則數（backend 通常已截好，這裡再保險一次）
  historyLimit: Number(process.env.AI_HISTORY_LIMIT || 10),
  maxMessageLength: Number(process.env.AI_MAX_MESSAGE_LENGTH || 2000),

  // agent 工具迴圈上限（LangGraph recursionLimit ≈ 2 * rounds + 1）
  toolMaxRounds: Number(process.env.AI_TOOL_MAX_ROUNDS || 4),

  // ── RAG（Qdrant）──
  qdrantUrl: process.env.QDRANT_URL || "http://localhost:6333",
  qdrantApiKey: process.env.QDRANT_API_KEY || "", // Qdrant Cloud 需要；本機自架不用
  qdrantCollection: process.env.QDRANT_COLLECTION || "livefit_support_kb",
  embeddingModel: process.env.AI_EMBEDDING_MODEL || "text-embedding-3-small",
  ragTopK: Number(process.env.AI_RAG_TOP_K || 4),
  ragMinScore: Number(process.env.AI_RAG_MIN_SCORE || 0.2),
};

export default config;
