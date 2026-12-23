
import personalityData from "./personality-types.json";

// 取得完整人格資料
export const getPersonalityData = () => {
return personalityData;
};

// 遞迴搜尋 JSON 中的人格資料
function findObjectsByCode(data, targetCode, results = []) {
if (Array.isArray(data)) {
data.forEach((item) => {
findObjectsByCode(item, targetCode, results);
});
} else if (data && typeof data === "object") {
if (
data.code === targetCode ||
data.id === targetCode
) {
results.push(data);
}

Object.values(data).forEach((value) => {
if (value && typeof value === "object") {
findObjectsByCode(value, targetCode, results);
}
});
}

return results;
}

// 依人格代碼取得人格
export function getPersonalityByCode(code) {
if (!code || typeof code !== "string") {
return null;
}

const results = findObjectsByCode(
personalityData,
code.trim().toUpperCase()
);

// 優先回傳四碼人格代碼的完整資料
return results.find(
(item) =>
typeof item.code === "string" &&
/^[FG][TI][CB][RP]$/.test(item.code)
) || null;
}

// 檢查人格資料是否成功載入
export function checkPersonalityData() {
return {
loaded: Boolean(personalityData),
dimensions: personalityData.dimensions?.length ?? 0,
project: personalityData.project ?? "Heartbeats",
};
}