# Heartbeats AI 雲端伴侶模組

此為可整合進 Heartbeats 前端專案的 React 功能模組，依團隊 Markdown/JSON 規格開發。

## 功能
- 16 種人格直接由 `data/personality-types.json` 讀取，角色代碼/名稱不由 AI 生成。
- 三種互動階段：剛認識、曖昧中、剛交往。
- 6 種可選聊天表現風格：熱情主動、溫柔細膩、幽默俏皮、冷靜理性、成熟可靠、浪漫創意。
- 聊天視窗、角色卡、開場白、訊息歷史、多輪對話與載入狀態。
- 16-bit 復古像素遊戲感 UI，繁體中文。
- `onSendMessage` 注入後端 API；不在瀏覽器端保存 API Key。

## 整合
把 `src/features/ai-companion/` 與 `data/personality-types.json` 放進專案，並在 React 頁面：

```jsx
import AiCompanion from "./features/ai-companion/AiCompanion";

export default function CompanionPage() {
  async function sendToBackend({ systemPrompt, messages, personalityCode, stage }) {
    const response = await fetch("/api/ai-companion/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, messages, personalityCode, stage }),
    });
    if (!response.ok) throw new Error("Chat API failed");
    return response.json(); // { content: "AI 回覆" }
  }
  return <AiCompanion onSendMessage={sendToBackend} />;
}
```

## 後端要求
- API Key 只存於伺服器環境變數，例如 `AI_API_KEY`，不要寫進前端或 Git。
- 接收 systemPrompt + 完整 messages，確保模型可參照前文進行多輪聊天。
- 後端驗證 personalityCode 必須存在於 JSON `typeByCode`，stage 必須是 meeting/ambiguity/dating；不要接受模型輸出的角色代碼。
- 模型回傳純文字 content；人格 code/name 由 UI 從共用 JSON 顯示。
- 建議加入速率限制、輸入長度限制、錯誤處理與隱私告知。

## 安裝/執行
這是功能模組，不是完整網站，因此不附獨立 dev server。請整合到團隊既有 React/Vite 專案後執行：

```bash
npm install
npm run dev
```

若團隊使用 Next.js 或其他框架，依既有架構接入，不要建立第二套重複網站。

## Git 協作
尚未執行 clone/branch/commit/push/PR：需要團隊 GitHub repository URL 與可用 Git 環境。請在本機操作：
```bash
git clone <REPO_URL>
cd <REPO_FOLDER>
git pull origin main
git switch -c feature/ai-cloud-companion
# 將模組檔案放入指定 feature 資料夾，檢查差異
git add src/features/ai-companion data/personality-types.json
git commit -m "feat: add AI cloud companion chat"
git push -u origin feature/ai-cloud-companion
```
到 GitHub 建立 Pull Request，base 選 main，compare 選 feature/ai-cloud-companion。不要直接 push main。
