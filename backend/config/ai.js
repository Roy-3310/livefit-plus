// AI 客服相關設定（backend 端）。
// 實際的 LLM 呼叫、RAG、Function Calling 都在獨立的 ai-service；
// backend 只負責 auth / 對話持久化 / 限流，並透過 HTTP 呼叫 ai-service。
module.exports = {
  // ── 獨立 AI 推論服務 ──
  aiServiceUrl: (
    process.env.AI_SERVICE_URL || "http://127.0.0.1:8090"
  ).replace(/\/+$/, ""),
  aiServiceToken: process.env.AI_SERVICE_TOKEN || "",
  aiServiceTimeoutMs: Number(process.env.AI_SERVICE_TIMEOUT_MS || 25000),

  // 存進 messages.model 的標示值（實際模型由 ai-service 決定）
  model: process.env.AI_CHAT_MODEL || "gpt-4o-mini",

  // ── 對話 / 輸入限制（backend 自行把關）──
  historyLimit: Number(process.env.AI_HISTORY_LIMIT || 10), // 帶入 prompt 的最近訊息則數
  maxMessageLength: Number(process.env.AI_MAX_MESSAGE_LENGTH || 2000),
  maxHistoryTurns: Number(process.env.AI_MAX_HISTORY_TURNS || 20), // 訪客請求可帶的 history 上限
  maxMessagesPerConversation: Number(
    process.env.AI_MAX_MESSAGES_PER_CONVERSATION || 200,
  ),

  // 限流門檻
  rateLimit: {
    userPerMinute: Number(process.env.AI_RATE_USER_PER_MIN || 20),
    guestPerMinute: Number(process.env.AI_RATE_GUEST_PER_MIN || 5),
  },
};
