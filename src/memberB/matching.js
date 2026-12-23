const DIMENSION_PAIRS = [
  { key: "pace", left: "F", right: "G", label: "關係推進速度" },
  { key: "closeness", left: "T", right: "I", label: "綜合親密距離" },
  { key: "conflictTiming", left: "C", right: "B", label: "衝突處理時機" },
  { key: "orientation", left: "R", right: "P", label: "戀愛取向" },
];

// 1. 驗證測驗結果：每對字母總和必須等於 5
export function validateQuizResult(result) {
  for (const side of ["self", "ideal"]) {
    const counts = result?.[side]?.counts;
    if (!counts) return { ok: false, reason: `缺少 ${side}.counts` };
    for (const d of DIMENSION_PAIRS) {
      const sum = (counts[d.left] ?? 0) + (counts[d.right] ?? 0);
      if (sum !== 5) {
        return { ok: false, reason: `${side} 維度 ${d.label} 總和需為 5，目前為 ${sum}` };
      }
    }
  }
  return { ok: true };
}

// 2. 情侶價值觀比對：用 counts 算各維度差距（0 最合、5 落差最大）
export function compareCouple(userA, userB) {
  const breakdown = DIMENSION_PAIRS.map((d) => {
    const aLeft = userA.self.counts[d.left];
    const bLeft = userB.self.counts[d.left];
    const diff = Math.abs(aLeft - bLeft);
    return {
      dimension: d.label,
      diff,
      alignmentPercent: Math.round((1 - diff / 5) * 100),
      userALeftRatio: `${d.left} ${aLeft * 20}%`,
      userBLeftRatio: `${d.left} ${bLeft * 20}%`,
    };
  });

  const sorted = [...breakdown].sort((x, y) => x.diff - y.diff);
  const avgAlignment = Math.round(
    breakdown.reduce((acc, item) => acc + item.alignmentPercent, 0) / breakdown.length
  );

  return {
    avgAlignment,
    mostAligned: sorted[0],
    biggestGap: sorted[sorted.length - 1],
    breakdown,
  };
}

// 3. 單身媒合排序：mode = "high"（高相似）或 "low"（低相似 / 互補探索）
export function matchSingles(currentUser, candidates, mode = "high") {
  const scored = candidates
    .filter((c) => c.userId !== currentUser.userId)
    .map((c) => {
      const comparison = compareCouple(currentUser, c);
      return {
        userId: c.userId,
        code: c.self.code,
        avgAlignment: comparison.avgAlignment,
        biggestGap: comparison.biggestGap.dimension,
      };
    });

  scored.sort((a, b) =>
    mode === "low" ? a.avgAlignment - b.avgAlignment : b.avgAlignment - a.avgAlignment
  );
  return scored;
}

