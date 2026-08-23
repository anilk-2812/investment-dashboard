// Transparent, rules-based screener score — NOT a return prediction. Every
// stock's score is a weighted percentile rank against the rest of the
// Nifty 50 universe on the factors below, and the full breakdown is always
// carried alongside the score so the UI never shows a bare number.

const FACTORS = [
  { key: "earningsGrowth", label: "Earnings growth (YoY)", weight: 0.2, higherIsBetter: true, isPercent: true },
  { key: "revenueGrowth", label: "Revenue growth (YoY)", weight: 0.15, higherIsBetter: true, isPercent: true },
  { key: "returnOnEquity", label: "Return on equity", weight: 0.2, higherIsBetter: true, isPercent: true },
  { key: "debtToEquity", label: "Debt / equity", weight: 0.15, higherIsBetter: false, isPercent: false },
  { key: "trailingPE", label: "P/E ratio", weight: 0.15, higherIsBetter: false, isPercent: false },
  { key: "cagr3y", label: "3yr price CAGR", weight: 0.15, higherIsBetter: true, isPercent: false },
];

function percentileRank(values, value) {
  const valid = values.filter((v) => v !== null && v !== undefined && Number.isFinite(v));
  if (!valid.length || value === null || value === undefined || !Number.isFinite(value)) return null;
  const below = valid.filter((v) => v < value).length;
  const equal = valid.filter((v) => v === value).length;
  return ((below + equal / 2) / valid.length) * 100;
}

function scoreStocks(stocks) {
  const universeByFactor = {};
  FACTORS.forEach((f) => {
    universeByFactor[f.key] = stocks.map((s) => s[f.key]).filter((v) => v !== null && v !== undefined && Number.isFinite(v) && (f.key !== "trailingPE" || v > 0));
  });

  const scored = stocks.map((stock) => {
    const breakdown = [];
    let weightedSum = 0;
    let weightUsed = 0;

    FACTORS.forEach((f) => {
      const raw = stock[f.key];
      const validForRanking = raw !== null && raw !== undefined && Number.isFinite(raw) && (f.key !== "trailingPE" || raw > 0);
      const pct = validForRanking ? percentileRank(universeByFactor[f.key], raw) : null;
      const directionalPct = pct === null ? null : f.higherIsBetter ? pct : 100 - pct;

      breakdown.push({
        key: f.key,
        label: f.label,
        raw,
        isPercent: f.isPercent,
        percentile: directionalPct === null ? null : Math.round(directionalPct),
        weight: f.weight,
      });

      if (directionalPct !== null) {
        weightedSum += directionalPct * f.weight;
        weightUsed += f.weight;
      }
    });

    const score = weightUsed > 0 ? Math.round(weightedSum / weightUsed) : null;
    return { ...stock, screenerScore: score, scoreBreakdown: breakdown, scoreCoverage: Math.round((weightUsed / 1) * 100) };
  });

  scored.sort((a, b) => (b.screenerScore ?? -1) - (a.screenerScore ?? -1));
  scored.forEach((s, i) => (s.rank = i + 1));
  return scored;
}

module.exports = { scoreStocks, FACTORS };
