// mfapi.in — a free, widely-used community API that republishes AMFI's own
// historical NAV data per scheme in clean JSON (AMFI's own site only
// publishes current-day NAV, not history). Cross-checked against AMFI's
// current NAV feed for identity/category; this is only used for the
// historical time series.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

async function fetchHistory(schemeCode) {
  const res = await fetch(`https://api.mfapi.in/mf/${schemeCode}`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`mfapi fetch failed for ${schemeCode}: ${res.status}`);
  const json = await res.json();
  return json.data || []; // [{date:"DD-MM-YYYY", nav:"123.45"}, ...] newest first
}

function parseDdMmYyyy(d) {
  const [dd, mm, yyyy] = d.split("-").map(Number);
  return Date.UTC(yyyy, mm - 1, dd) / 1000;
}

// Mirrors yahoo.computeCagr's approach but for mfapi's {date, nav} rows
// (newest first). Returns null if there's not enough history for the window.
function computeCagrFromHistory(history, yearsBack) {
  if (!history.length) return null;
  const points = history
    .map((h) => ({ ts: parseDdMmYyyy(h.date), nav: Number(h.nav) }))
    .filter((p) => Number.isFinite(p.ts) && Number.isFinite(p.nav) && p.nav > 0)
    .sort((a, b) => a.ts - b.ts);
  if (points.length < 2) return null;

  const last = points[points.length - 1];
  const targetTs = last.ts - yearsBack * 365.25 * 24 * 60 * 60;

  let bestIdx = -1;
  let bestDiff = Infinity;
  for (let i = 0; i < points.length; i++) {
    const diff = Math.abs(points[i].ts - targetTs);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  if (bestIdx === -1 || bestDiff > 20 * 24 * 60 * 60) return null; // within ~20 days of target

  const start = points[bestIdx];
  const actualYears = (last.ts - start.ts) / (365.25 * 24 * 60 * 60);
  if (actualYears < yearsBack * 0.9) return null;

  const cagr = Math.pow(last.nav / start.nav, 1 / actualYears) - 1;
  return Math.round(cagr * 1000) / 10;
}

module.exports = { fetchHistory, computeCagrFromHistory };
