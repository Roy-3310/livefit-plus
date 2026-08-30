import express from "express";
import config from "./config.js";
import { generate } from "./agent.js";

const app = express();
app.use(express.json({ limit: "256kb" }));

app.get("/healthz", (req, res) => {
  res.json({ status: "ok", openaiConfigured: Boolean(config.openaiApiKey) });
});

// backend 專用內部端點：X-Internal-Token 守門
app.post("/generate", async (req, res) => {
  if (
    !config.internalToken ||
    req.get("X-Internal-Token") !== config.internalToken
  ) {
    return res.status(401).json({ error: "unauthorized" });
  }

  if (!config.openaiApiKey) {
    return res.status(503).json({ error: "AI 客服尚未完成設定，請稍後再試" });
  }

  const { userMessage, history, toolsEnabled, authToken } = req.body || {};

  if (
    typeof userMessage !== "string" ||
    userMessage.trim() === "" ||
    userMessage.length > config.maxMessageLength
  ) {
    return res.status(400).json({ error: "userMessage 不正確" });
  }
  if (history !== undefined && !Array.isArray(history)) {
    return res.status(400).json({ error: "history 格式不正確" });
  }

  try {
    const result = await generate({
      authToken: typeof authToken === "string" ? authToken : null,
      history: Array.isArray(history) ? history : [],
      userMessage: userMessage.trim(),
      toolsEnabled: Boolean(toolsEnabled),
    });
    res.json(result);
  } catch (err) {
    console.error("[ai-service] generate error:", err?.message || err);
    res.status(503).json({ error: "AI 客服暫時無法回應，請稍後再試" });
  }
});

app.listen(config.port, () => {
  console.log(`ai-service listening on ${config.port}`);
});
