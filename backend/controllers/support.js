const config = require("../config");
const appError = require("../utils/appError");
const { isValidString } = require("../utils/validUtils");
const conversationService = require("../services/support/conversationService");
const aiClient = require("../services/support/aiClient");

const aiConfig = config.get("ai");

function validateContent(value) {
  return (
    isValidString(value) && value.trim().length <= aiConfig.maxMessageLength
  );
}

const supportController = {
  // POST /api/support/chat — 訪客 / 一次性問答，不落庫
  async guestChat(req, res, next) {
    const { message, history } = req.body;
    if (!validateContent(message)) {
      return next(appError(400, "訊息內容不正確"));
    }
    if (history !== undefined && !Array.isArray(history)) {
      return next(appError(400, "history 格式不正確"));
    }
    // 訪客：可用公開工具（教練/課程/方案）；帶了 token 才提供個人資料工具
    const result = await aiClient.generate({
      authToken: req.user ? req.headers.authorization : null,
      toolsEnabled: Boolean(req.user),
      history: Array.isArray(history)
        ? history.slice(-aiConfig.maxHistoryTurns)
        : [],
      userMessage: message.trim(),
    });
    res.json({ status: "success", data: { reply: result.content } });
  },

  // POST /api/support/conversations — 建立新對話
  async createConversation(req, res, next) {
    const { title } = req.body || {};
    if (title !== undefined && !isValidString(title)) {
      return next(appError(400, "標題不正確"));
    }
    const convo = await conversationService.createConversation(
      req.user.id,
      title ? title.trim().slice(0, 200) : undefined,
    );
    res.status(201).json({
      status: "success",
      data: {
        conversation: {
          id: convo.id,
          title: convo.title,
          created_at: convo.created_at,
        },
      },
    });
  },

  // GET /api/support/conversations — 本人對話列表
  async listConversations(req, res, next) {
    const { page, per } = req.query;
    const data = await conversationService.listConversations(req.user.id, {
      page,
      per,
    });
    res.json({ status: "success", data });
  },

  // GET /api/support/conversations/:conversationId/messages
  async listMessages(req, res, next) {
    const convo = await conversationService.getOwned(
      req.user.id,
      req.params.conversationId,
    );
    if (!convo) return next(appError(404, "找不到對話"));

    const { before, limit } = req.query;
    const rows = await conversationService.listMessages(convo.id, {
      before,
      limit,
    });
    res.json({
      status: "success",
      data: {
        messages: rows.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          created_at: m.created_at,
        })),
      },
    });
  },

  // POST /api/support/conversations/:conversationId/messages — 核心
  async postMessage(req, res, next) {
    const convo = await conversationService.getOwned(
      req.user.id,
      req.params.conversationId,
    );
    if (!convo) return next(appError(404, "找不到對話"));

    const { content } = req.body;
    if (!validateContent(content)) {
      return next(appError(400, "訊息內容不正確"));
    }

    const count = await conversationService.countMessages(convo.id);
    if (count >= aiConfig.maxMessagesPerConversation) {
      return next(appError(400, "此對話訊息數已達上限，請開新對話"));
    }

    // 若最後一則已是 user（前次 OpenAI 失敗後重試），不重複插入
    const recent = await conversationService.getRecentMessages(convo.id, 1);
    const lastIsPendingUser =
      recent.length === 1 &&
      recent[0].role === "user" &&
      recent[0].content === content.trim();

    const userMessage = lastIsPendingUser
      ? recent[0]
      : await conversationService.appendMessage(convo.id, {
          role: "user",
          content: content.trim(),
        });

    const history = await conversationService.getRecentMessages(
      convo.id,
      aiConfig.historyLimit + 1,
    );
    // 去掉剛存的當前這則（它會單獨當 userMessage 傳入）
    const priorHistory = history.filter((m) => m.id !== userMessage.id);

    // RAG 檢索 + Function Calling（公開資料工具 + 本人堂數 / 課表 / 訂單 / 個資）
    const result = await aiClient.generate({
      authToken: req.headers.authorization,
      toolsEnabled: true,
      history: priorHistory,
      userMessage: userMessage.content,
    }); // 失敗會 throw 503

    const assistantMessage = await conversationService.appendMessage(convo.id, {
      role: "assistant",
      content: result.content,
      model: aiConfig.model,
      tokenUsage: result.usage?.total_tokens,
      metadata:
        result.toolsUsed.length || result.ragUsed
          ? { tools_used: result.toolsUsed, rag_used: result.ragUsed }
          : null,
    });

    await conversationService.touchConversation(convo.id, {
      maybeTitleFrom: userMessage.content,
    });

    res.status(201).json({
      status: "success",
      data: {
        user_message: {
          id: userMessage.id,
          role: "user",
          content: userMessage.content,
          created_at: userMessage.created_at,
        },
        assistant_message: {
          id: assistantMessage.id,
          role: "assistant",
          content: assistantMessage.content,
          created_at: assistantMessage.created_at,
        },
      },
    });
  },

  // PATCH /api/support/conversations/:conversationId
  async renameConversation(req, res, next) {
    const { title } = req.body;
    if (!isValidString(title)) {
      return next(appError(400, "標題不正確"));
    }
    const updated = await conversationService.renameConversation(
      req.user.id,
      req.params.conversationId,
      title,
    );
    if (!updated) return next(appError(404, "找不到對話"));
    res.json({ status: "success", data: { conversation: updated } });
  },

  // DELETE /api/support/conversations/:conversationId
  async deleteConversation(req, res, next) {
    const ok = await conversationService.softDeleteConversation(
      req.user.id,
      req.params.conversationId,
    );
    if (!ok) return next(appError(404, "找不到對話"));
    res.json({ status: "success", data: null });
  },
};

module.exports = supportController;
