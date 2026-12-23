import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3001;
console.log("目前執行的是 Heartbeats 新版 server.js");

// Middleware
app.use(cors());
app.use(express.json());

// 測試後端
app.get("/api/health", (req, res) => {
res.json({
status: "ok",
message: "Heartbeats AI Backend is running!",
ai: "Ollama Local AI",
});
});

// AI 聊天接口
app.post("/api/chat", async (req, res) => {
    console.log("收到聊天請求：", req.body.message);
try {
const { systemPrompt, message, history = [] } = req.body;

// 檢查必要資料
if (!systemPrompt || !message) {
return res.status(400).json({
error: "缺少人格提示詞或聊天訊息",
});
}

// 整理聊天紀錄
const conversation = history
.filter((item) =>
["user", "assistant"].includes(item.role)
)
.map((item) => ({
role: item.role,
content: item.content,
}));

// 呼叫本機 Ollama
const response = await fetch(
"http://localhost:11434/api/chat",
{
method: "POST",
headers: {
"Content-Type": "application/json",
},
body: JSON.stringify({
model: "qwen3:0.6b",
messages: [
{
role: "system",
content: systemPrompt,
},
...conversation,
{
role: "user",
content: message,
},
],
stream: false,
}),
}
);

if (!response.ok) {
throw new Error(
`Ollama 回應錯誤：${response.status}`
);
}

const data = await response.json();

res.json({
reply: data.message.content,
});

} catch (error) {
console.error("Local AI Error:", error.message);

res.status(500).json({
error: "本機 AI 回覆失敗，請確認 Ollama 是否正在執行。",
});
}
});

// 啟動伺服器
app.listen(PORT, () => {
console.log(
`Heartbeats backend running at http://localhost:${PORT}`
);
});

 
