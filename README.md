# LiveFit+ 　健身教練媒合平台 + LangChain AI 客服

全端側專案：會員可瀏覽教練、購買堂數方案、預約線上課程；右下角的 AI 客服能用自然語言回答
平台問題、查知識庫（RAG），並在登入後查詢「本人」的堂數 / 課表 / 訂單（Function Calling）。

> 由 hexschool 後端班的驗收作業擴充而來，之後把 AI 客服重構成獨立的 LangChain agent 服務。

<!-- TODO: 放一張首頁截圖 + 一張 AI 客服對話 GIF -->

---

## 技術棧

| 層 | 用了什麼 |
|---|---|
| 前端 | Vue 3 · Vite 7 · Pinia · vue-router · Tailwind CSS v4 · axios · ECharts（管理端營收圖） |
| 後端 API | Express 5（CommonJS）· TypeORM 0.3（EntitySchema）· PostgreSQL 16 · JWT 驗證 |
| AI 服務 | **獨立 Node ESM 服務** · LangChain v1 `createAgent`（建在 LangGraph 上）· OpenAI `gpt-4o-mini` |
| RAG | Qdrant 向量資料庫 · `text-embedding-3-small` · 知識庫來源 `ai-service/knowledge/faq.md` |
| Function Calling | 9 個工具，全部轉呼叫後端既有 REST API（帶使用者 JWT，天然資料隔離） |
| 基礎設施 | Docker Compose（開發）· Caddy 反向代理 + 自動 HTTPS（部署） |
| API 文件 | Swagger UI（`docs/openapi.yaml`） |

---

## 架構

```mermaid
flowchart LR
    B[瀏覽器 / Vue SPA]
    subgraph Edge
      C[Caddy<br/>反向代理 + HTTPS]
    end
    F[frontend<br/>靜態檔]
    A[backend<br/>Express 5 + TypeORM]
    AI[ai-service<br/>LangChain createAgent]
    PG[(PostgreSQL)]
    Q[(Qdrant)]
    O[OpenAI API]

    B --> C
    C -->|/| F
    C -->|/api/*| A
    A -->|對話持久化 / auth / 限流| PG
    A -->|POST /generate<br/>X-Internal-Token| AI
    AI -->|RAG 檢索| Q
    AI -->|LLM / embeddings| O
    AI -->|工具呼叫，轉發使用者 JWT| A
```

**設計重點**

- **AI 相關全部隔離在 `ai-service`**：CJS 後端一行程式都不用改成 ESM，LangChain 生態的依賴不污染後端。
- **後端是唯一入口**：前端只跟 `/api/**` 對話，OpenAI API Key 只存在 `ai-service`，永遠不進前端。
- **資料隔離**：`conversations` / `messages` 每筆查詢都帶 `user_id`；AI 的個人工具沒有 user id 參數，
  只能用「當前請求的 JWT」對應的會員資料。
- **失效降級**：Qdrant 掛掉 → 自動 fallback 整份 FAQ；`ai-service` 掛掉 → 後端回友善 503、使用者訊息保留可重試。

詳細的 AI 客服設計說明（架構決策、請求生命週期、Prompt 設計、安全）：
<https://claude.ai/code/artifact/d4b48137-e193-4517-a5dd-e43e3c8c6500>
（註：該文件 §03–06 尚待與「獨立 ai-service」的新架構同步。）

---

## 本機開發

需求：Docker Desktop、一組 OpenAI API Key。

```bash
# 1. 準備環境變數
cp backend/.env.example backend/.env
#   編輯 backend/.env，至少填入：
#     OPENAI_API_KEY=sk-...
#     AI_SERVICE_TOKEN=<openssl rand -hex 24>

# 2. 啟動全部服務（frontend / backend / ai-service / postgres / qdrant / swagger）
npm run dev            # = docker compose up -d --build

# 3. 建立 AI 知識庫向量索引（第一次，或改了 faq.md 後）
npm run kb:build       # = docker compose exec ai-service npm run kb:build

# 4. （可選）塞假教練 / 方案資料
docker compose exec backend npm run seed
```

| 服務 | 位置 |
|---|---|
| 前端 | <http://localhost:3000> |
| 後端 API | <http://localhost:8080/api> |
| Swagger UI | <http://localhost:8081> |
| Qdrant 儀表板 | <http://localhost:6333/dashboard> |

其他指令：`npm run dev:logs`、`npm run dev:down`、`npm run db:reset`（清庫重來）。

---

## 部署 A：Vercel + Render（免費、無伺服器管理）

| 元件 | 平台 |
|---|---|
| frontend | Vercel |
| backend / ai-service | Render（Docker web service，`render.yaml` Blueprint） |
| PostgreSQL | Neon |
| 向量資料庫 | Qdrant Cloud（free 1GB） |

> ⚠️ Render free 方案閒置 15 分鐘會休眠，第一次開聊天可能等約 1 分鐘冷啟。

1. **Neon**：建 project，記下 host / user / password / database。
2. **Qdrant Cloud**：建 free cluster，記下 URL 與 API key。
3. **Render**：`New → Blueprint` 指向本 repo → 套用 `render.yaml`，會建出 `livefit-backend`、`livefit-ai-service`。
   到各服務 Environment 分頁填標 `sync: false` 的變數：
   - backend：`DB_HOST` `DB_USERNAME` `DB_PASSWORD` `DB_DATABASE`（Neon）、`AI_SERVICE_URL=https://livefit-ai-service.onrender.com`
   - ai-service：`OPENAI_API_KEY`、`BACKEND_API_URL=https://livefit-backend.onrender.com/api`、`QDRANT_URL`、`QDRANT_API_KEY`

   （`JWT_SECRET` / `AI_SERVICE_TOKEN` 由 Render 自動產生並共用。）
   首次 deploy 時 backend 會自動跑 migration，連假教練 / 方案資料一起建好。
4. **建 RAG 索引**（對 Qdrant Cloud，本機跑一次）：
   ```bash
   cd ai-service && cp .env.example .env   # 填 OPENAI_API_KEY / QDRANT_URL / QDRANT_API_KEY
   npm install && npm run kb:build
   ```
5. **Vercel**：Import repo → Root Directory 選 `frontend` → 環境變數
   `VITE_API_BASE_URL=https://livefit-backend.onrender.com/api/`（結尾要有 `/`）→ Deploy。
6. 到 OpenAI 後台為該 key 設每月用量上限。開 Vercel 網址測試。

## 部署 B：單台 VPS + Docker Compose + Caddy

要完全掌控、無冷啟、單一指令跑完時用。只有 Caddy 對外開 80 / 443；沒網域可用 `<VPS-IP>.sslip.io`
（Caddy 會拿到正式 Let's Encrypt 憑證）。

```bash
# VPS 上（Ubuntu 22.04+，已裝 Docker Engine + compose plugin）
git clone https://github.com/Roy-3310/livefit-plus.git && cd livefit-plus

cp .env.example .env
#   填入：DOMAIN=<VPS-IP>.sslip.io、ACME_EMAIL、
#         POSTGRES_PASSWORD / JWT_SECRET / AI_SERVICE_TOKEN（openssl rand -hex）、OPENAI_API_KEY

npm run prod          # = docker compose -f docker-compose.prod.yml up -d --build
npm run prod:kb       # 建 RAG 索引
# 開 https://<VPS-IP>.sslip.io
```

換成真網域：改 `.env` 的 `DOMAIN`，DNS A record 指向 VPS，`docker compose -f docker-compose.prod.yml up -d caddy`。

---

## 專案結構

```
frontend/     Vue 3 SPA
backend/      Express REST API + TypeORM entities / migrations
ai-service/   LangChain v1 agent（ESM）— RAG + Function Calling
docs/         openapi.yaml
docker-compose.yml         本機開發
docker-compose.prod.yml    部署 B：VPS + Caddy
Caddyfile
render.yaml                 部署 A：Render Blueprint（backend + ai-service）
frontend/vercel.json        部署 A：Vercel SPA fallback
```

## 授權

MIT，見 [LICENSE](./LICENSE)。
