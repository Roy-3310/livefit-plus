/**
 * 建立 / 重建 AI 客服知識庫向量索引（Qdrant）。
 *
 *   cd ai-service && npm run kb:build
 *   （容器內：docker compose exec ai-service npm run kb:build）
 *
 * 來源：ai-service/knowledge/faq.md → 依標題切段 → RecursiveCharacterTextSplitter
 *       → OpenAI embeddings → Qdrant collection。
 * QdrantVectorStore.fromDocuments 會自動建立 collection（維度由 embedding 決定，1536）。
 * 重跑前先刪除舊 collection，可安全重建。
 */
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import config from "../src/config.js";
import { qdrant } from "../src/rag/qdrantClient.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FAQ_PATH = path.join(__dirname, "..", "knowledge", "faq.md");

// 依 Markdown 標題（# ~ ####）切成段落，保留所屬標題
function splitByHeadings(raw) {
  const text = raw.replace(/<!--[\s\S]*?-->/g, "").trim();
  const sections = [];
  let current = { heading: "", body: [] };
  const flush = () => {
    if (current.heading || current.body.join("").trim()) sections.push(current);
  };
  for (const line of text.split("\n")) {
    if (/^#{1,4}\s/.test(line)) {
      flush();
      current = { heading: line.replace(/^#+\s*/, "").trim(), body: [] };
    } else {
      current.body.push(line);
    }
  }
  flush();
  return sections
    .map((s) => ({ heading: s.heading, body: s.body.join("\n").trim() }))
    .filter((s) => s.body);
}

async function main() {
  if (!config.openaiApiKey) {
    console.error("✗ 未設定 OPENAI_API_KEY");
    process.exit(1);
  }

  const raw = fs.readFileSync(FAQ_PATH, "utf8");
  const sections = splitByHeadings(raw);

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 900,
    chunkOverlap: 150,
  });

  const docs = [];
  for (const sec of sections) {
    const prefix = sec.heading ? `【${sec.heading}】\n` : "";
    const parts = await splitter.splitText(sec.body);
    for (const part of parts) {
      docs.push(
        new Document({
          pageContent: prefix + part,
          metadata: { heading: sec.heading, source: "faq.md" },
        }),
      );
    }
  }
  console.log(`切出 ${docs.length} 個片段，開始 embedding（${config.embeddingModel}）…`);

  // 先刪掉舊 collection（若存在），確保乾淨重建
  await qdrant.deleteCollection(config.qdrantCollection).catch(() => {});

  const embeddings = new OpenAIEmbeddings({
    model: config.embeddingModel,
    apiKey: config.openaiApiKey,
  });

  await QdrantVectorStore.fromDocuments(docs, embeddings, {
    client: qdrant,
    collectionName: config.qdrantCollection,
  });

  console.log(`✓ 完成：${docs.length} 筆已寫入 Qdrant collection「${config.qdrantCollection}」`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
