import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";
import config from "../config.js";
import { qdrant } from "./qdrantClient.js";

// 知識庫向量檢索。任何錯誤都不拋出 —— 呼叫端會 fallback 到完整 FAQ。

let storePromise = null;
let availabilityCache = null;
let availabilityCheckedAt = 0;
const AVAILABILITY_TTL = 30 * 1000;

function getEmbeddings() {
  return new OpenAIEmbeddings({
    model: config.embeddingModel,
    apiKey: config.openaiApiKey,
  });
}

async function getStore() {
  if (!storePromise) {
    storePromise = QdrantVectorStore.fromExistingCollection(getEmbeddings(), {
      client: qdrant,
      collectionName: config.qdrantCollection,
    }).catch((err) => {
      storePromise = null; // 允許下次重試
      throw err;
    });
  }
  return storePromise;
}

export const retriever = {
  // Qdrant + 知識庫 collection 是否就緒（帶 30 秒快取，失敗不拋錯）
  async isAvailable() {
    const now = Date.now();
    if (
      availabilityCache !== null &&
      now - availabilityCheckedAt < AVAILABILITY_TTL
    ) {
      return availabilityCache;
    }
    try {
      await getStore();
      availabilityCache = true;
    } catch (err) {
      console.warn("[rag] collection unavailable:", err?.message || err);
      availabilityCache = false;
    }
    availabilityCheckedAt = now;
    return availabilityCache;
  },

  // 依問題取回最相關的知識片段；任何錯誤都回空陣列
  async search(query, k = config.ragTopK) {
    try {
      const store = await getStore();
      const hits = await store.similaritySearchWithScore(query, k);
      return hits
        .filter(([, score]) => (score ?? 0) >= config.ragMinScore)
        .map(([doc, score]) => ({
          text: doc.pageContent || "",
          heading: doc.metadata?.heading || "",
          score,
        }))
        .filter((h) => h.text);
    } catch (err) {
      console.error("[rag] retrieval error:", err?.message || err);
      return [];
    }
  },

  _resetCache() {
    availabilityCache = null;
    availabilityCheckedAt = 0;
    storePromise = null;
  },
};
