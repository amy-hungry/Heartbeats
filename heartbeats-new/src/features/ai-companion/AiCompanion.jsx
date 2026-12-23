import { useMemo, useState } from "react";
import "./AiCompanion.css";
import {
getPersonalityByCode,
checkPersonalityData,
} from "./data/personalityService";

const PERSONALITY_CODES = [
"FTCR", "FTCP", "FTBR", "FTBP",
"FICR", "FICP", "FIBR", "FIBP",
"GTCR", "GTCP", "GTBR", "GTBP",
"GICR", "GICP", "GIBR", "GIBP",
];
const RELATIONSHIP_STAGES = [
{
id: "first_meeting",
name: "剛認識",
description: "從認識彼此、建立熟悉感開始。"
},
{
id: "ambiguous",
name: "曖昧中",
description: "逐漸增加關心與默契，建立親近感。"
},
{
id: "dating",
name: "交往中",
description: "以穩定陪伴、溝通及共同生活為核心。"
}
];

function AiCompanion() {
const [selectedCode, setSelectedCode] = useState("FTCR");
const [selectedStage, setSelectedStage] = useState("first_meeting");
const [copied, setCopied] = useState(false);
const [messages, setMessages] = useState([]);
const [inputMessage, setInputMessage] = useState("");
const [isLoading, setIsLoading] = useState(false);
const [chatError, setChatError] = useState("");

const dataStatus = useMemo(
() => checkPersonalityData(),
[]
);

const personality = useMemo(
() => getPersonalityByCode(selectedCode),
[selectedCode]
);

// 將人格資料轉換成 AI 角色提示詞
const systemPrompt = useMemo(() => {
if (!personality) return "";

return `
你是 Heartbeats 的 AI 伴侶。

以下是你必須遵守的人格設定：

${JSON.stringify(personality, null, 2)}

目前的關係階段：

${RELATIONSHIP_STAGES.find(
(stage) => stage.id === selectedStage
)?.name}

階段互動說明：

${RELATIONSHIP_STAGES.find(
(stage) => stage.id === selectedStage
)?.description}

請遵守以下規則：
1. 使用繁體中文進行對話。
2. 依照指定人格的行為模式及語氣互動。
3. 尊重使用者的意願、界線及個人空間。
4. 不得自行修改使用者的測驗分數。
5. 不得擅自改變指定的人格代碼。
6. 不要將動物習性當作人類心理診斷。
7. 保持自然、真誠且有一致性的對話風格。
`;
}, [personality, selectedStage]);

// 複製 AI 人格提示詞
const handleCopyPrompt = async () => {
if (!systemPrompt) return;

try {
await navigator.clipboard.writeText(systemPrompt);
setCopied(true);

setTimeout(() => {
setCopied(false);
}, 2000);
} catch (error) {
alert("複製失敗，請確認瀏覽器剪貼簿權限。");
}
};

// 切換關係階段
const handleStageChange = (stageId) => {
setSelectedStage(stageId);
setMessages([]);
setChatError("");
};
// 傳送訊息給 AI 伴侶
const handleSendMessage = async () => {
const message = inputMessage.trim();

if (!message || isLoading) return;

const newMessages = [
...messages,
{
role: "user",
content: message,
},
];

setMessages(newMessages);
setInputMessage("");
setIsLoading(true);
setChatError("");

try {
const response = await fetch(
"http://localhost:3001/api/chat",
{
method: "POST",
headers: {
"Content-Type": "application/json",
},
body: JSON.stringify({
systemPrompt,
message,
history: messages,
}),
}
);

const responseText = await response.text();

console.log("HTTP 狀態：", response.status);
console.log("收到的內容：", responseText);

let data;

try {
data = JSON.parse(responseText);
} catch {
throw new Error(
"收到的不是 JSON，請查看瀏覽器 Console。"
);
}

if (!response.ok) {
throw new Error(
data.error || "AI 回覆失敗"
);
}

setMessages((previous) => [
...previous,
{
role: "assistant",
content: data.reply,
},
]);
} catch (error) {
setChatError(error.message);
} finally {
setIsLoading(false);
}
};


return (
<main className="ai-companion">
<header className="companion-header">
<p className="eyebrow">HEARTBEATS</p>
<h1>AI 雲端伴侶</h1>
<p>選擇你想認識的戀愛人格。</p>
</header>

<section className="companion-panel">
<h2>選擇伴侶人格</h2>

<label htmlFor="personality-select">
人格代碼
</label>

<select
id="personality-select"
value={selectedCode}
onChange={(event) => {
setSelectedCode(event.target.value);
setMessages([]);
setChatError("");
}}
>
{PERSONALITY_CODES.map((code) => (
<option key={code} value={code}>
{code}
</option>
))}
</select>
<div className="relationship-stage-section">
<h3>目前關係階段</h3>

<div className="relationship-stage-options">
{RELATIONSHIP_STAGES.map((stage) => (
<button
key={stage.id}
type="button"
className={
selectedStage === stage.id
? "stage-button active"
: "stage-button"
}
onClick={() => handleStageChange(stage.id)}
>
{stage.name}
</button>
))}
</div>

<p>
{
RELATIONSHIP_STAGES.find(
(stage) => stage.id === selectedStage
)?.description
}
</p>
</div>
{personality ? (
<div className="personality-result">
<div className="personality-code">
{personality.code}
</div>

<h2>
{personality.name ||
personality.title ||
"尚未設定人格名稱"}
</h2>

<p>
{personality.description ||
personality.corePersonality ||
personality.core_personality ||
"人格資料已載入，可以查看完整角色設定。"}
</p>

<details>
<summary>查看完整人格資料</summary>
<pre>
{JSON.stringify(personality, null, 2)}
</pre>
</details>

<div className="prompt-section">
<h3>AI 角色提示詞</h3>

<p>
已根據目前選擇的人格產生專屬提示詞。
</p>

<button
type="button"
onClick={handleCopyPrompt}
>
{copied ? "已複製！" : "複製 AI 人格提示詞"}
</button>
</div>
</div>
) : (
<div className="error-message">
找不到人格代碼：{selectedCode}
<p>
請確認 personality-types.json
是否包含完整的 16 種人格資料。
</p>
</div>
)}
</section>

<section className="companion-panel chat-panel">
<h2>與 AI 伴侶聊天</h2>

<div className="chat-messages">
{messages.length === 0 ? (
<p className="chat-empty">
開始和你的 AI 伴侶聊天吧！
</p>
) : (
messages.map((msg, index) => (
<div
key={index}
className={`chat-message ${msg.role}`}
>
<strong>
{msg.role === "user" ? "你" : "AI 伴侶"}
</strong>
<p>{msg.content}</p>
</div>
))
)}

{isLoading && (
<div className="chat-message assistant">
AI 伴侶正在思考中...
</div>
)}
</div>

{chatError && (
<p className="chat-error">
{chatError}
</p>
)}

<div className="chat-input-area">
<input
type="text"
value={inputMessage}
onChange={(event) =>
setInputMessage(event.target.value)
}
onKeyDown={(event) => {
if (event.key === "Enter") {
handleSendMessage();
}
}}
placeholder="輸入你想說的話..."
disabled={isLoading}
/>

<button
type="button"
onClick={handleSendMessage}
disabled={isLoading || !inputMessage.trim()}
>
{isLoading ? "傳送中..." : "傳送"}
</button>
</div>
</section>

<section className="companion-panel">
<h2>系統狀態</h2>

<p>
人格資料：
{dataStatus.loaded ? "已載入" : "未載入"}
</p>

<p>
核心維度：
{dataStatus.dimensions} 個
</p>

<p>
目前選擇：
{selectedCode}
</p>

<p>
AI API：
尚未串接
</p>
</section>
</main>
);
}

export default AiCompanion;
