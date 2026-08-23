// Official NSE-published Nifty 50 constituent list. Refetched periodically
// rather than hardcoded, since index composition changes at reconstitution.
const NIFTY50_URL = "https://archives.nseindia.com/content/indices/ind_nifty50list.csv";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const header = lines[0].split(",");
  return lines.slice(1).map((line) => {
    // Company names sometimes contain commas inside quotes; NSE's file does
    // not currently quote fields, but guard with a simple CSV split anyway.
    const cols = line.split(",");
    const row = {};
    header.forEach((h, i) => (row[h.trim()] = (cols[i] || "").trim()));
    return row;
  });
}

async function fetchNifty50() {
  const res = await fetch(NIFTY50_URL, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`NSE Nifty50 list fetch failed: ${res.status}`);
  const text = await res.text();
  const rows = parseCsv(text);
  return rows
    .filter((r) => r["Symbol"])
    .map((r) => ({
      symbol: r["Symbol"],
      name: r["Company Name"],
      sector: r["Industry"],
      isin: r["ISIN Code"],
      yahooSymbol: `${r["Symbol"]}.NS`,
    }));
}

module.exports = { fetchNifty50 };
