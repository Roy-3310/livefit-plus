import request from "./request.js";

// 訪客 / 一次性問答（不落庫）。未登入也可呼叫；request 攔截器在有 token 時會自動帶上。
export function postGuestChat(data) {
  return request.post("support/chat", data);
}

// 以下皆需登入
export function createConversation(data = {}) {
  return request.post("support/conversations", data);
}

export function getConversations(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request.get(`support/conversations${query ? `?${query}` : ""}`);
}

export function getConversationMessages(conversationId, params = {}) {
  const query = new URLSearchParams(params).toString();
  return request.get(
    `support/conversations/${conversationId}/messages${query ? `?${query}` : ""}`,
  );
}

export function postConversationMessage(conversationId, data) {
  return request.post(`support/conversations/${conversationId}/messages`, data);
}

export function patchConversation(conversationId, data) {
  return request.patch(`support/conversations/${conversationId}`, data);
}

export function deleteConversation(conversationId) {
  return request.delete(`support/conversations/${conversationId}`);
}
