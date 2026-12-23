# Heartbeats｜心動預言書 v2.1

校園情境 × 復古像素文字冒險。這是第一部分「雙人格測驗」的獨立整合版，不會取代組員的情侶比較、媒合或 LM Studio 伴侶模組。

## 立即開始

1. 完整解壓縮 ZIP（不要只移出 HTML），在 VS Code 使用「File → Open Folder」開啟 Heartbeats-v2。
2. 安裝 Live Server 擴充套件（若已安裝可跳過），右鍵點選根目錄的 index.html，選 Open with Live Server。
3. 瀏覽器開啟後按「開始故事」。不要直接雙擊 HTML，因為 JS 需要讀取 JSON，瀏覽器對 file:// 有限制。
4. 替代方式：在專案根目錄開啟終端機，執行 `python3 -m http.server 8000`（Windows 可使用 `py -m http.server 8000`），再開啟 http://localhost:8000/。
無需 npm install、API 金鑰、登入或資料庫即可遊玩。手機測試請使用同一區域網路的本機 IP 或部署後網址。

## 組員交接

- 保留原始 `data/personality-types.json` 完全不變。16 種代碼固定順序 F/G、T/I、C/B、R/P；原共用角色資料可繼續使用。
- 測驗路徑：`quiz/index.html`；故事與分支：`quiz/data/story.json`；文字腳本：`docs/heartbeats-story-script-v2.md`。
- 原本共享結果契約：瀏覽器 localStorage 的 `heartbeats.result.v1`，只有完整完成故事才正式寫入：`{schemaVersion:1, project:"Heartbeats", self:{code,counts,spectra}, ideal:{code,counts,spectra}, completedAt, ending}`，ending 可為 together / reflect / self。四維 spectra 含 id、a、b、firstPercent、secondPercent。
- 本機存檔是另一個 key：`heartbeats.quiz.save.v2`。記錄已選擇的節點、故事進度、性別顯示設定與界線資料。舊版 v1 存檔不會遷移。私人界線、性別偏好、補充筆記不放入共用 result.v1 或分享網址。若要雲端同步，先取得玩家明確同意，再共同定義資料契約和刪除方式。
- `quiz/js/scoring.js`：自身和理想各 20 個選擇、每維 5 題。每題只計一次，分數比例是答案頻率。境界、性別、結局不計分。
- `assets/animals/<四碼>.png`（16 張），`assets/portraits/<四碼>-male.png` / `-female.png`（32 張），`assets/characters/`（匿名顯影、表情），`assets/backgrounds/`（20 場景與地圖）。
- `result/<四碼>/index.html`：16 個可公開分享的靜態頁，僅類型資料，選用 query string ideal=四碼 可展示分享者自己同意公開的理想類型。公開頁以統一女性版立繪展示類型，不代表分享者本人性別。

### Git 合併建議（不要直接推 main）

請先在現有團隊 repo 中取得最新 main，建立新分支：
```sh
git checkout main
git pull
git checkout -b feature/quiz-v2
```
將整合包的 quiz/、result/、assets 中新增素材、docs 中腳本與 tests 複製到團隊專案對應位置。不要用整合包覆蓋其他組員已寫好的根 index.html、package.json 或既有資料夾；若現有 assets 同名，先比對再決定。共用人格 JSON 相同則無需覆蓋。與組員確認結果契約、路由與合併衝突，再執行：
```sh
git status
git add quiz result assets docs tests
git commit -m "Integrate Heartbeats quiz v2"
git push -u origin feature/quiz-v2
```
在 GitHub 開 Pull Request 並由組員 review，合併後再部署。此包尚未上傳或改動團隊 repo。

## 分享與部署

- 支援本機產生 1080×1920（限動）或 1080×1350（貼文）PNG，預設只分享自身人格；玩家須勾選才包含理想伴侶。
- 新增 LINE 與 Threads 專屬分享連結，點擊後開啟平台分享選單或預填發文畫面，玩家自行確認送出。保留瀏覽器原生分享與複製專屬結果網址。IG 限動可下載圖卡後手動上傳，並使用連結貼紙或複製結果網址。無需 Threads API token，不會自動發布。正式啟用 LINE 分享前請確認遵守 LINE Social Plugins 使用指南。
- 部署整個專案至靜態網站後才能讓別人打開分享連結。本機 localhost 不能當作正式社群網址。
- 若需要社群連結預覽，請將下列示例中的 網站網址 替換為實際公開部署網址（包括專案子路徑、不加尾斜線），於專案根目錄執行，再重新部署：
  - macOS/Linux: `PUBLIC_BASE_URL=https://你的網站網址 node tools/build-result-pages.cjs`
  - Windows PowerShell: `$env:PUBLIC_BASE_URL="https://你的網站網址"; node tools/build-result-pages.cjs`
  會生成帶絕對 og:image 與 og:url 的 16 個公開頁。社群快取和實際預覽仍需在公開網址上驗證。

## 驗收與限制

- 50 個流程節點（40 個人格計分、6 個界線紀錄、3 個劇情或性別選擇及完整揭曉），全部路線走相同計分節點。三個結局均不改變分數。
- 章節、選項結果、場景、角色顯影、校園地圖、手機訊息風格、存檔、男女立繪、四維結果、界線反思、分享圖卡及公開類型頁均已接上程式。
- `npm test`：256 個自身/理想組合與素材路徑測試；`node tests/flow.test.js`：三條真實 JS 狀態流程、重回主選單、結果格式與性別切換測試。
- `node tests/share.test.js`：結果網址、社群分享參數及本機網址防護測試。
- 完整瀏覽器測試另附 `tests/browser.test.cjs`（需 Python、Node、Playwright 與 Chromium，安裝後在專案根目錄執行）。此執行環境缺少真正 Chromium 程式，故尚未完成真實瀏覽器畫面、下載、分享、手機版的端到端測試；請在 VS Code Live Server 優先試玩與驗證。
- 美術採已生成的原創像素圖鑑及背景，切分並重用。不同選擇依故事設定切換場景或表情，並非每個選項都有獨立插畫；匿名輪廓與最後的角色立繪是不同素材。未加入背景音樂。
- 尚未做心理計量信效度驗證，只能作自我探索及交流參考；不診斷人格、不保證配對適合度。Threads、LM Studio、情侶比較與媒合皆保留給後續模組。
