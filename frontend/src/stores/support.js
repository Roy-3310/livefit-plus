import { defineStore } from "pinia";
import { getDataFromCookieByKey } from "../utils/cookie.js";
import {
  postGuestChat,
  createConversation,
  getConversations,
  getConversationMessages,
  postConversationMessage,
  deleteConversation as apiDeleteConversation,
} from "../api/support.js";

const GUEST_STORAGE_KEY = "support_guest_messages";
const HISTORY_TURNS = 10;

function loadGuestMessages() {
  try {
    const raw = sessionStorage.getItem(GUEST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveGuestMessages(messages) {
  try {
    sessionStorage.setItem(
      GUEST_STORAGE_KEY,
      JSON.stringify(messages.filter((m) => !m.pending && !m.error)),
    );
  } catch {
    /* 忽略 sessionStorage 失敗 */
  }
}

function readErrMessage(error, fallback) {
  const data = error?.response?.data;
  if (data && typeof data.message === "string") return data.message;
  return fallback;
}

export const useSupportStore = defineStore("support", {
  state: () => ({
    isOpen: false,
    view: "chat", // 'chat' | 'list'
    conversations: [],
    activeId: null,
    messages: [], // { id?, role, content, pending?, error? }
    status: "idle", // 'idle' | 'loading' | 'error'
    errorMsg: "",
    conversationsLoaded: false,
  }),

  getters: {
    isLoggedIn: () => Boolean(getDataFromCookieByKey("token")),
    canRetry: (state) =>
      state.status === "error" &&
      state.messages.some((m) => m.role === "user"),
  },

  actions: {
    open() {
      this.isOpen = true;
      if (this.isLoggedIn) {
        this.view = this.activeId ? "chat" : "list";
        this.fetchConversations();
      } else {
        this.view = "chat";
        if (this.messages.length === 0) this.messages = loadGuestMessages();
      }
    },

    close() {
      this.isOpen = false;
    },

    toggle() {
      this.isOpen ? this.close() : this.open();
    },

    async fetchConversations() {
      if (!this.isLoggedIn) return;
      try {
        const res = await getConversations({ per: 20 });
        this.conversations = res.data.conversations;
        this.conversationsLoaded = true;
      } catch (error) {
        this.errorMsg = readErrMessage(error, "載入對話紀錄失敗");
      }
    },

    async openConversation(id) {
      this.activeId = id;
      this.view = "chat";
      this.status = "loading";
      this.messages = [];
      try {
        const res = await getConversationMessages(id);
        this.messages = res.data.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
        }));
        this.status = "idle";
      } catch (error) {
        this.status = "error";
        this.errorMsg = readErrMessage(error, "載入對話失敗");
      }
    },

    startNewConversation() {
      this.activeId = null;
      this.messages = [];
      this.status = "idle";
      this.errorMsg = "";
      this.view = "chat";
    },

    showList() {
      if (!this.isLoggedIn) return;
      this.view = "list";
      this.fetchConversations();
    },

    _recentHistory() {
      return this.messages
        .filter((m) => !m.pending && !m.error && (m.role === "user" || m.role === "assistant"))
        .slice(-HISTORY_TURNS)
        .map((m) => ({ role: m.role, content: m.content }));
    },

    async sendMessage(text) {
      const content = (text || "").trim();
      if (!content || this.status === "loading") return;

      this.errorMsg = "";
      this.status = "loading";

      // 移除前一次失敗殘留的 pending / error 泡泡
      this.messages = this.messages.filter((m) => !m.pending && !m.error);

      const historyBeforeSend = this._recentHistory();
      this.messages.push({ role: "user", content });
      this.messages.push({ role: "assistant", content: "", pending: true });

      try {
        if (this.isLoggedIn) {
          await this._sendAsMember(content);
        } else {
          await this._sendAsGuest(content, historyBeforeSend);
        }
        this.status = "idle";
      } catch (error) {
        // 保留 user 泡泡，pending 轉為 error
        const pending = this.messages.find((m) => m.pending);
        if (pending) {
          pending.pending = false;
          pending.error = true;
          pending.content = readErrMessage(
            error,
            "AI 客服暫時無法回應，請稍後再試",
          );
        }
        this.status = "error";
        this.errorMsg = readErrMessage(error, "傳送失敗");
      }
    },

    async _sendAsGuest(content, history) {
      const res = await postGuestChat({ message: content, history });
      const pending = this.messages.find((m) => m.pending);
      if (pending) {
        pending.pending = false;
        pending.content = res.data.reply;
      }
      saveGuestMessages(this.messages);
    },

    async _sendAsMember(content) {
      if (!this.activeId) {
        const created = await createConversation({});
        this.activeId = created.data.conversation.id;
      }
      const res = await postConversationMessage(this.activeId, { content });
      const { user_message, assistant_message } = res.data;

      // 對齊 id：把樂觀的 user 泡泡補上 id
      const userBubble = [...this.messages].reverse().find(
        (m) => m.role === "user" && !m.id,
      );
      if (userBubble) userBubble.id = user_message.id;

      const pending = this.messages.find((m) => m.pending);
      if (pending) {
        pending.pending = false;
        pending.id = assistant_message.id;
        pending.content = assistant_message.content;
      }
      this.fetchConversations();
    },

    retryLast() {
      const lastUser = [...this.messages].reverse().find((m) => m.role === "user");
      if (!lastUser) return;
      // 去掉失敗泡泡與最後一則 user（sendMessage 會重新加入）
      const idx = this.messages.lastIndexOf(lastUser);
      this.messages = this.messages.slice(0, idx);
      this.sendMessage(lastUser.content);
    },

    async removeConversation(id) {
      try {
        await apiDeleteConversation(id);
        this.conversations = this.conversations.filter((c) => c.id !== id);
        if (this.activeId === id) this.startNewConversation();
      } catch (error) {
        this.errorMsg = readErrMessage(error, "刪除失敗");
      }
    },

    // 登入狀態改變時（登入 / 登出）重置 widget
    resetForAuthChange() {
      this.conversations = [];
      this.activeId = null;
      this.messages = [];
      this.status = "idle";
      this.errorMsg = "";
      this.conversationsLoaded = false;
      this.view = "chat";
    },
  },
});
