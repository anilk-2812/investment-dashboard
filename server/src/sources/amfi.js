// AMFI (Association of Mutual Funds in India) publishes this official daily
// NAV file for every scheme in the industry — the authoritative source for
// fund identity, category and current NAV. It has no historical data, so
// mfapi.js is used alongside it for return history.
const NAV_URL = "https://www.amfiindia.com/spages/NAVAll.txt";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

async function fetchAllSchemes() {
  const res = await fetch(NAV_URL, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`AMFI NAV fetch failed: ${res.status}`);
  const text = await res.text();
  return parseNavAll(text);
}

function parseNavAll(text) {
  const lines = text.split(/\r?\n/);
  const schemes = [];
  let category = null;
  let amc = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("Scheme Code;")) continue; // header row

    if (line.includes(";")) {
      const parts = line.split(";");
      if (parts.length < 8) continue;
      const [schemeCode, isinGrowth, isinDiv, name, plan, option, nav, date] = parts;
      schemes.push({
        schemeCode: schemeCode.trim(),
        isin: isinGrowth.trim() !== "-" ? isinGrowth.trim() : null,
        name: name.trim(),
        plan: plan.trim(),
        option: option.trim(),
        nav: Number(nav) || null,
        date: date.trim(),
        category,
        amc,
      });
    } else if (/Schemes\(/i.test(line)) {
      category = line.replace(/^Open Ended Schemes\(/i, "").replace(/^Close Ended Schemes\(/i, "").replace(/\)$/, "").trim();
    } else {
      amc = line;
    }
  }
  return schemes;
}

// Direct Plan + Growth option only — the version relevant to a retail
// investor comparing funds (lowest expense ratio, no payout drag on NAV).
function directGrowthOnly(schemes) {
  return schemes.filter(
    (s) => /^direct/i.test(s.plan) && /growth/i.test(s.option) && !/idcw|dividend|bonus/i.test(s.option)
  );
}

module.exports = { fetchAllSchemes, parseNavAll, directGrowthOnly };
