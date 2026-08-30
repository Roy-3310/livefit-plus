import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { api } from "./backendApi.js";

// 個人工具：本人資料 / 堂數 / 課表 / 訂單。只在帶了合法 JWT 時提供，
// 且完全交由 backend 既有 API 的 isAuth 做身分驗證。
// authToken 由 agent 的 context 傳入（createAgent contextSchema）。

function tokenOf(runConfig) {
  return runConfig?.context?.authToken || null;
}

const needLogin = JSON.stringify({ error: "此查詢需要會員登入" });

const getMyProfile = tool(
  async (_args, runConfig) => {
    const token = tokenOf(runConfig);
    if (!token) return needLogin;
    const data = await api("/users/profile", { token });
    return JSON.stringify(data.user); // { name, email }
  },
  {
    name: "get_my_profile",
    description:
      "查詢目前登入會員本人的基本資料（姓名、Email）。問「我是誰」「我的名字」「我的帳號 Email」時使用。",
    schema: z.object({}),
  },
);

const getMyBookingsAndCredits = tool(
  async (_args, runConfig) => {
    const token = tokenOf(runConfig);
    if (!token) return needLogin;
    return JSON.stringify(await api("/users/courses", { token }));
  },
  {
    name: "get_my_bookings_and_credits",
    description:
      "查詢目前登入會員本人的剩餘可用堂數、已使用堂數，以及已預約的課程清單（課名、教練、時間、會議連結、是否取消）。",
    schema: z.object({}),
  },
);

const getMyPurchases = tool(
  async (_args, runConfig) => {
    const token = tokenOf(runConfig);
    if (!token) return needLogin;
    const data = await api("/users/credit-package", { token });
    return JSON.stringify({ count: data.length, purchases: data });
  },
  {
    name: "get_my_purchases",
    description:
      "查詢目前登入會員本人的方案購買紀錄（方案名稱、堂數、金額、購買時間）。",
    schema: z.object({}),
  },
);

export const personalTools = [
  getMyProfile,
  getMyBookingsAndCredits,
  getMyPurchases,
];
