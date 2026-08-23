// Unofficial Yahoo Finance endpoints (no official public API exists). Widely
// used, free, no account needed. Quotes typically run 15-20 min delayed for
// NSE. Fundamentals require a short-lived cookie+crumb handshake.

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

let crumbCache = null; // { crumb, cookie, fetchedAt }
const CRUMB_TTL_MS = 45 * 60 * 1000;

async function getCrumb() {
  if (crumbCache && Date.now() - crumbCache.fetchedAt < CRUMB_TTL_MS) return crumbCache;

  const cookieRes = await fetch("https://fc.yahoo.com", { headers: { "User-Agent": UA }, redirect: "manual" });
  const setCookie = cookieRes.headers.get("set-cookie");
  const cookie = setCookie ? setCookie.split(";")[0] : "";

  const crumbRes = await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", {
    headers: { "User-Agent": UA, Cookie: cookie },
  });
  if (!crumbRes.ok) throw new Error(`Yahoo crumb fetch failed: ${crumbRes.status}`);
  const crumb = await crumbRes.text();

  crumbCache = { crumb, cookie, fetchedAt: Date.now() };
  return crumbCache;
}

async function fetchChart(yahooSymbol, range = "5y", interval = "1mo") {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=${range}&interval=${interval}`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`Yahoo chart fetch failed for ${yahooSymbol}: ${res.status}`);
  const json = await res.json();
  const result = json.chart && json.chart.result && json.chart.result[0];
  if (!result) throw new Error(`Yahoo chart returned no data for ${yahooSymbol}`);
  const timestamps = result.timestamp || [];
  const closes = (result.indicators.quote[0] && result.indicators.quote[0].close) || [];
  const meta = result.meta || {};
  return { timestamps, closes, meta };
}

async function fetchQuoteSummary(yahooSymbol, retried = false) {
  const { crumb, cookie } = await getCrumb();
  const modules = "summaryDetail,defaultKeyStatistics,financialData,price";
  const url = `https://query2.finance.yahoo.com/v10/finance/quoteSummary/${encodeURIComponent(
    yahooSymbol
  )}?modules=${modules}&crumb=${encodeURIComponent(crumb)}`;
  const res = await fetch(url, { headers: { "User-Agent": UA, Cookie: cookie } });
  if (res.status === 401 && !retried) {
    crumbCache = null;
    return fetchQuoteSummary(yahooSymbol, true);
  }
  if (!res.ok) throw new Error(`Yahoo quoteSummary fetch failed for ${yahooSymbol}: ${res.status}`);
  const json = await res.json();
  const result = json.quoteSummary && json.quoteSummary.result && json.quoteSummary.result[0];
  if (!result) throw new Error(`Yahoo quoteSummary returned no data for ${yahooSymbol}`);
  return result;
}

// Yahoo represents "no data" inconsistently: sometimes the key is absent,
// sometimes it's null, and sometimes it's an empty object `{}` (seen on
// financialData.returnOnEquity for several Nifty 50 tickers). All three must
// normalize to null, or downstream math silently produces NaN.
function raw(field) {
  if (field === null || field === undefined) return null;
  if (typeof field === "object") {
    return "raw" in field && Number.isFinite(field.raw) ? field.raw : null;
  }
  return Number.isFinite(field) ? field : null;
}

// Finds the close price closest to `yearsBack` years before the last data
// point and computes annualized CAGR between that point and the latest.
function computeCagr(timestamps, closes, yearsBack) {
  if (!timestamps.length || !closes.length) return null;
  const lastIdx = closes.length - 1;
  let lastClose = closes[lastIdx];
  let lastIdxAdj = lastIdx;
  while (lastIdxAdj > 0 && (lastClose === null || lastClose === undefined)) {
    lastIdxAdj -= 1;
    lastClose = closes[lastIdxAdj];
  }
  if (lastClose === null || lastClose === undefined) return null;

  const lastTs = timestamps[lastIdxAdj];
  const targetTs = lastTs - yearsBack * 365.25 * 24 * 60 * 60;

  let bestIdx = -1;
  let bestDiff = Infinity;
  for (let i = 0; i < timestamps.length; i++) {
    if (closes[i] === null || closes[i] === undefined) continue;
    const diff = Math.abs(timestamps[i] - targetTs);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  // Require the matched point to be reasonably close to the target date
  // (within ~2 months) so a fund/stock younger than the window doesn't
  // silently produce a misleading CAGR from its earliest available data.
  if (bestIdx === -1 || bestDiff > 60 * 24 * 60 * 60) return null;

  const startClose = closes[bestIdx];
  if (!startClose || startClose <= 0) return null;
  const actualYears = (lastTs - timestamps[bestIdx]) / (365.25 * 24 * 60 * 60);
  if (actualYears < yearsBack * 0.85) return null;

  const cagr = Math.pow(lastClose / startClose, 1 / actualYears) - 1;
  return Math.round(cagr * 1000) / 10; // percent, 1 decimal
}

module.exports = { fetchChart, fetchQuoteSummary, computeCagr, raw };
