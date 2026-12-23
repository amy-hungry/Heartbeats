# Heartbeats｜心動預言書 v3 整合預覽

三人分支整合版。原型，不是經過心理計量驗證的測驗。首頁連接戀愛測驗、情侶比對／單身媒合及 AI 伴侶。

## 檔案與來源
- quiz-preview：完整原有 40 道計分情境、劇情及分支、16 種人格、32 個男女擬人角色、結果頁與分享圖卡。新增返回網站首頁、前往其他功能的入口。沿用 heartbeats.result.v1 本機結果。
- feat/member-b-db-matching：保留 src/memberB/matching.js 的 compareCouple、matchSingles 演算法；移除檔案尾端 console 示範。原分支只有函式及人格規格，沒有建表與 UI，因此此次新增 matching/、supabase/schema.sql。
- feat/ai-chat-ollama：原始 React + Express 專案完整保留在 reference/heartbeats-new/，不包含於部署輸出。為配合原站的靜態 HTML 架構，將 16 人格、三關係階段、對話功能移植至 companion/，新增同源 API。保留本機 Ollama qwen3:0.6b 路線；雲端另用 Workers AI，兩者均非瀏覽器直連本機。
- 三份提供的 personality-types.json 內容 SHA-256 相同。data/personality-types.json 是部署使用的共用資料；根目錄人格文件保留供組員協作。

## 本機先測
需要 Node.js 20.19+，建議 Node 22 或 24。於解壓後 Heartbeats-integrated 資料夾開啟 VS Code，終端機：
```sh
npm test
npm start
```
開啟 http://127.0.0.1:8788/ 。
核心網站不需安裝 npm 套件。npm start 會建置 dist 並啟動本機伺服器。停止：Ctrl+C。
- 測驗：完整流程；結果儲存在本機。
- 情侶：雙方做完測驗，明確同意後把自己的 HB1. 比對碼私下傳給對方。比對碼只含自我人格代碼及四維計分，沒有身份、私人回答或理想對象；它不是加密資料。雙方交換後各自比對。不是持久的帳號綁定或聊天室。
- 單身：可看虛構示範名單，或完成下列 Supabase 設定後加入雲端測試名單。相似度不是交往成功率；候選限 100 人，無陌生人聯絡功能。
- AI：無模型時顯示未連線，不會假造 AI 回覆。開場為明確標示的預設情境。
- 本機 Ollama：安裝並啟動 Ollama，終端機執行 `ollama pull qwen3:0.6b`，再保持 Ollama 服務開啟（必要時 `ollama serve`）。模型名稱可用 `OLLAMA_MODEL=模型名稱 npm start` 更換。本機服務只綁定 127.0.0.1。不要將 Ollama 的 11434 port 直接公開。

## Supabase：你可以代為設定
1. 登入 https://supabase.com/dashboard ，先問組員是否已有同名專案；若有請由擁有者邀請你加入。若沒有，建議在自己的組織建立專用測試專案 Heartbeats。不是新增 GitHub repository。
2. 專案建立完成後，進入左側 SQL Editor → New query。確認是正確的測試專案。
3. 在 VS Code 打開 supabase/schema.sql，完整複製至 SQL Editor，按 Run。此檔新增 hb_profiles 與 RLS 規則，沒有 DROP TABLE 或 TRUNCATE；若已存在同名表，先查 schema，不要盲目執行。未經授權不碰他人現有資料。
4. Table Editor 確認 hb_profiles 出現。Authentication → Sign In / Providers（或 Authentication 的登入設定）啟用 Anonymous Sign-ins；確認 Data API 已啟用。匿名帳號適合課堂測試，在大規模公開前設置 CAPTCHA / Turnstile、用量限制及正式登入策略。
5. 在 Connect 或 Project Settings / API Keys 找 Project URL、Publishable key（或舊的 anon key）。修改 matching/config.js：
```js
export const SUPABASE_URL='https://YOUR-PROJECT.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY='sb_publishable_...';
```
這兩個值是前端可用的公開設定；禁止將 service_role、sb_secret_、資料庫密碼寫入程式或 GitHub，也不要貼到聊天。RLS 限定匿名登入身分只能新增、修改、刪除自己的資料，登入者僅看見自己及同意媒合的使用者。不要使用真實姓名或聯絡方式。不要隨意在這個課堂原型中收集實際感情隱私。
6. 本機重新執行 npm start，用兩個獨立瀏覽器／無痕視窗完成測驗，使用不同虛構暱稱勾選同意並加入。相互可見後更換高／低相似度，再測退出刪除。兩個帳號是同一瀏覽器不同無痕／一般 session，而不是同 session 的分頁。
7. 若要關閉測試，請先退出媒合。匿名帳號無法在清除瀏覽器後重新取得，日後需定期清理測試帳號及資料。
官方文件：https://supabase.com/docs/guides/auth/auth-anonymous 、https://supabase.com/docs/guides/database/secure-data

## GitHub 整合（保留三位組員原始分支）
三份 ZIP 是快照，不含 Git 歷史。quiz-preview 先前可能是獨立歷史，不要 force push 或直接合併 unrelated histories。以下從團隊 main 開新分支，僅把整合後檔案帶入；如果 main 已有更新，請先逐項比對覆寫的同名檔。

在 macOS 終端機的新資料夾執行：
```sh
cd ~/Downloads
git clone https://github.com/amy-hungry/Heartbeats.git Heartbeats-team
cd Heartbeats-team
git fetch --all
git switch -c integration-v3 origin/main
```
假設整合 ZIP 解壓在 ~/Downloads/Heartbeats-integrated，確認位置後：
```sh
rsync -av --exclude=dist --exclude=.git --exclude=node_modules ~/Downloads/Heartbeats-integrated/ ./
git status
git diff --stat
npm test
npm run build
git add .
git diff --cached --stat
git commit -m "Integrate quiz, matching and AI companion"
git push -u origin integration-v3
```
不要使用 `--delete`、`git push --force`。rsync 會覆寫同名檔案，請先確認 main 目前是否有組員的其他變更、檢查 git diff。若已存在 integration-v3，請改新名稱或先取得團隊同意。GitHub 開 PR：base main、compare integration-v3，讓組員確認後再合併，不要刪除三位原始分支。原 repository 可保持 Private。

## Cloudflare Pages：統一網址
建議先部署 integration-v3 的預覽，驗收全部功能，再決定正式分支。
沿用現有 heartbeats-cuv.pages.dev Pages 專案，不要先刪除舊部署。
- Workers & Pages → heartbeats 對應的 **Pages** 專案 → Settings → Build & deployments。
- Repository: amy-hungry/Heartbeats；Production branch 先不變；啟用 integration-v3 的 preview deployment。確認 root directory 為 repository 根目錄。
- Build command: `npm run build`
- Build output directory: `dist`
- 若另有網址，Build environment variable 的 PUBLIC_BASE_URL 設成正式網站 base URL（預設為 https://heartbeats-cuv.pages.dev）。在 production 和 preview 中分別確認設定。
- Functions 檔應保留在 repository 根的 functions/，不需複製進 dist。build script 只發佈公開網站檔案，不會把 SQL、原始 React 後端、測試或 secrets 發佈。
- 若舊設定只複製 quiz/、assets/ 等，需以 npm run build 取代。
- 檢查 preview 首頁、quiz/、matching/、companion/、result/FTCR/。正式驗收後由專案擁有者把 Production branch 切為 integration-v3，或 PR 合併 main 後切成 main。
- 注意：不同網域（preview、production、localhost）各有獨立的本機測驗存檔。

## AI 雲端部署（可選）
Cloudflare Pages 專案的 Settings → 選對環境（Preview / Production）→ Bindings → Add → Workers AI，Variable name 填 AI。另在 Variables and Secrets 新增 **Secret** HB_DEMO_CODE，自行設定足夠長、難猜的課堂體驗碼，只交給小組及老師；不要提交到 GitHub。部署或重部署後，在 companion/ 應顯示可傳送訊息。
本版公開 API 須同源且提供體驗碼才能呼叫，但不是完整的大規模身分驗證／防濫用機制。保持小範圍課堂測試，對 /api/chat 設定速率及用量限制，注意 Workers AI 額度及費用；不需要公開讓陌生人聊天。若不設 AI binding／體驗碼，網站仍可開啟但聊天會顯示尚未設定。
雲端模型預設 @cf/meta/llama-3.1-8b-instruct；它不同於組員的本機 Ollama 模型。可在 functions/api/chat.js 修改為確定支援的 Workers AI 模型。官方：https://developers.cloudflare.com/pages/functions/bindings/#workers-ai
不要把本機 localhost:3001 或 localhost:11434 寫成公開網站的聊天 API，它只會連向使用者自己的電腦。

## 驗證
npm test 涵蓋 256 組雙人格組合、三種結局、分享路徑、整合比對、排序、AI 訊息驗證與模擬 API。npm run build 建立 dist。
真實 Supabase schema、認證與 Workers AI 需要專案管理者完成設定後驗證。瀏覽器測試程式已附；目前執行環境 Chromium 缺少實際二進位，未能完成畫面測試。可在本機安裝 Playwright 後執行（非必要部署依賴）。請上正式站後以不同裝置完整操作確認。
