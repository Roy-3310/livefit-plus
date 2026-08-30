const { IsNull, LessThan } = require("typeorm");
const { dataSource } = require("../../db/data-source");
const { isUuid } = require("../../utils/validUtils");

const PREVIEW_LEN = 50;

function convoRepo() {
  return dataSource.getRepository("Conversation");
}
function msgRepo() {
  return dataSource.getRepository("Message");
}

const conversationService = {
  async createConversation(userId, title) {
    const saved = await convoRepo().save({
      user_id: userId,
      ...(title ? { title } : {}),
    });
    return saved;
  },

  // 找出屬於該使用者、未刪除的對話；id 非法直接回 null（避免 uuid cast 錯誤）
  async getOwned(userId, conversationId) {
    if (!isUuid(conversationId)) return null;
    return convoRepo().findOne({
      where: { id: conversationId, user_id: userId, deleted_at: IsNull()},
    });
  },

  async listConversations(userId, { page = 1, per = 20 } = {}) {
    const take = Math.min(Math.max(Number(per) || 20, 1), 50);
    const currentPage = Math.max(Number(page) || 1, 1);

    const [rows, total] = await convoRepo().findAndCount({
      where: { user_id: userId, deleted_at: IsNull()},
      order: { updated_at: "DESC" },
      skip: (currentPage - 1) * take,
      take,
    });

    const conversations = await Promise.all(
      rows.map(async (c) => {
        const last = await msgRepo().findOne({
          where: { conversation_id: c.id },
          order: { created_at: "DESC" },
        });
        const count = await msgRepo().count({
          where: { conversation_id: c.id },
        });
        return {
          id: c.id,
          title: c.title,
          last_message_preview: last
            ? last.content.slice(0, PREVIEW_LEN)
            : null,
          message_count: count,
          updated_at: c.updated_at,
        };
      }),
    );

    return {
      conversations,
      pagination: { page: currentPage, per: take, total },
    };
  },

  // 依時間正序回傳（給前端顯示 / 給 prompt 使用）
  async listMessages(conversationId, { before, limit = 50 } = {}) {
    const take = Math.min(Math.max(Number(limit) || 50, 1), 100);
    const where = { conversation_id: conversationId };
    if (before) {
      // before 為 ISO 時間字串：取更早的訊息
      where.created_at = LessThan(new Date(before));
    }
    const rows = await msgRepo().find({
      where,
      order: { created_at: "DESC" },
      take,
    });
    return rows.reverse();
  },

  async getRecentMessages(conversationId, limit = 10) {
    const rows = await msgRepo().find({
      where: { conversation_id: conversationId },
      order: { created_at: "DESC" },
      take: Math.max(Number(limit) || 10, 1),
    });
    return rows.reverse();
  },

  async countMessages(conversationId) {
    return msgRepo().count({ where: { conversation_id: conversationId } });
  },

  async appendMessage(conversationId, { role, content, model, tokenUsage, metadata }) {
    return msgRepo().save({
      conversation_id: conversationId,
      role,
      content,
      model: model || null,
      token_usage: typeof tokenUsage === "number" ? tokenUsage : null,
      metadata: metadata || null,
    });
  },

  // 更新 updated_at；若標題仍為預設，用首則使用者訊息補上
  async touchConversation(conversationId, { maybeTitleFrom } = {}) {
    const patch = { updated_at: new Date() };
    if (maybeTitleFrom) {
      const convo = await convoRepo().findOneBy({ id: conversationId });
      if (convo && convo.title === "新對話") {
        patch.title = maybeTitleFrom.trim().slice(0, 30) || "新對話";
      }
    }
    await convoRepo().update({ id: conversationId }, patch);
  },

  async renameConversation(userId, conversationId, title) {
    const convo = await this.getOwned(userId, conversationId);
    if (!convo) return null;
    await convoRepo().update({ id: conversationId }, { title: title.trim().slice(0, 200) });
    return { id: conversationId, title: title.trim().slice(0, 200) };
  },

  async softDeleteConversation(userId, conversationId) {
    const convo = await this.getOwned(userId, conversationId);
    if (!convo) return false;
    await convoRepo().update(
      { id: conversationId },
      { deleted_at: () => "now()" },
    );
    return true;
  },
};

module.exports = conversationService;
