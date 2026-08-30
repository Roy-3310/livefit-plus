const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const config = require("../config");
const isAuth = require("../middlewares/isAuth");
const optionalAuth = require("../middlewares/optionalAuth");
const supportController = require("../controllers/support");

const aiConfig = config.get("ai");

const keyByUserOrIp = (req) =>
  req.user?.id ? `u:${req.user.id}` : `ip:${req.ip}`;

const jsonTooMany = {
  status: "failed",
  message: "請求過於頻繁，請稍後再試",
};

// 訪客單次問答：以 IP 計，較嚴（登入者打此端點則用會員額度）
const guestChatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: (req) =>
    req.user ? aiConfig.rateLimit.userPerMinute : aiConfig.rateLimit.guestPerMinute,
  keyGenerator: keyByUserOrIp,
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  message: jsonTooMany,
});

// 會員端點：以 user id 計
const memberLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: aiConfig.rateLimit.userPerMinute,
  keyGenerator: keyByUserOrIp,
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  message: jsonTooMany,
});

// ── 訪客 / 一次性問答（不落庫）──
router.post("/chat", optionalAuth, guestChatLimiter, supportController.guestChat);

// ── 以下皆需登入 ──
router.use(isAuth);
router.use(memberLimiter);

router.post("/conversations", supportController.createConversation);
router.get("/conversations", supportController.listConversations);
router.patch("/conversations/:conversationId", supportController.renameConversation);
router.delete("/conversations/:conversationId", supportController.deleteConversation);
router.get(
  "/conversations/:conversationId/messages",
  supportController.listMessages,
);
router.post(
  "/conversations/:conversationId/messages",
  supportController.postMessage,
);

module.exports = router;
