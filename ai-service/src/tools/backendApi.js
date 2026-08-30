import config from "../config.js";

// 所有 Function Calling 工具一律透過呼叫 backend 既有 RESTful API 取得資料。
// 個人工具帶上使用者的 JWT，身分驗證完全交給 backend 的 isAuth；
// 工具不接受 user id 參數，永遠只會拿到「當前 token 對應會員」自己的資料。

const BASE = config.backendApiUrl;

export async function api(path, { token } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: token ? { Authorization: token } : {},
  });
  let body = {};
  try {
    body = await res.json();
  } catch {
    /* ignore */
  }
  if (!res.ok) {
    throw new Error(body.message || `API ${path} 回應 ${res.status}`);
  }
  return body.data;
}
