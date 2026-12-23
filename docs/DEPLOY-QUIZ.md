# 獨立測驗預覽部署（amy-hungry/Heartbeats）

此包預先以 GitHub Pages 的預設專案網址 https://amy-hungry.github.io/Heartbeats/ 產生社群 OG 預覽。這是預定網址，不代表目前已經上線。若 GitHub 設定自訂網域，請按照 README 的 PUBLIC_BASE_URL 重建結果頁。

## 組員協作與公開試玩分開

建議主開發分支與預覽部署分支分離。不要直接把本包根目錄覆蓋既有 main；不要把組員的後端資料、金鑰或未同意公開的東西放上公開網站。預覽分支只放本包的靜態測驗，不包含其他模組。若 repo 為私有且未支援 Pages，先確認方案，不要自行改成公開。

若要先建立獨立 quiz-preview 分支，需確認該遠端分支尚不存在。建議使用新解壓縮的資料夾（非組員正開發的 clone），VS Code 終端機：
```sh
git init -b quiz-preview
git remote add origin https://github.com/amy-hungry/Heartbeats.git
git ls-remote --heads origin quiz-preview
```
如果最後一行列出任何結果，代表名稱已被使用，先停下並確認，不要覆蓋或強制推送。若完全無輸出且命令成功，方可繼續：
```sh
git add .
git commit -m "Deploy Heartbeats quiz preview v2.1"
git push -u origin quiz-preview
```
此獨立預覽分支有獨立歷史，不能當作日後合併 main 的一般 PR；正式整合時從團隊 main 建立 feature/quiz-v2，檢查現有路徑及共享契約，再合併測驗檔案。

## GitHub Pages

repo → Settings → Pages → Build and deployment → Source: Deploy from a branch → quiz-preview → /(root) → Save。
需要維護者／管理員權限；若已有部署，先與組員確認再更換發布來源。部署成功後驗證 Pages 顯示的網站網址、HTTPS、quiz/、result/FTCR/ 以及 assets 是否可從另一台電腦開啟。

## 社群分享驗證

完成一輪遊戲：分享到 LINE／Threads 只會開啟各平台的分享介面，不會自動發布。確認朋友可以從分享結果按「測測我的戀愛人格」。Instagram 下載圖卡（9:16）後貼限動，另加網站連結貼紙；也可使用裝置的其他社群選單。公開預覽圖（OG）最後需要用真實部署後網址測試。若平台要求登入，玩家自行登入。
