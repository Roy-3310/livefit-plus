import { QdrantClient } from "@qdrant/js-client-rest";
import config from "../config.js";

// 共用 Qdrant client。checkCompatibility: false —— 略過 client/server 版本檢查的雜訊 log。
export const qdrant = new QdrantClient({
  url: config.qdrantUrl,
  apiKey: config.qdrantApiKey || undefined, // Qdrant Cloud 用；本機自架留空
  checkCompatibility: false,
});
