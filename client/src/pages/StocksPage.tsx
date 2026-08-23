import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Stock } from "../lib/types";
import { fmtCrore, fmtFraction, fmtNum, fmtPct, pctColorClass, timeAgo } from "../lib/format";
import { ScoreBadge } from "../components/ScoreBadge";

type SortKey = "rank" | "screenerScore" | "trailingPE" | "cagr3y" | "returnOnEquity" | "marketCap";

export default function StocksPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.get<{ stocks: Stock[]; fetchedAt: string }>("/stocks").then((r) => {
      setStocks(r.stocks);
      setFetchedAt(r.fetchedAt);
    });
  }, []);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir(key === "rank" ? "asc" : "desc");
    }
  }

  const filtered = stocks.filter(
    (s) => s.symbol.toLowerCase().includes(query.toLowerCase()) || s.name.toLowerCase().includes(query.toLowerCase())
  );
  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey] ?? -Infinity;
    const bv = b[sortKey] ?? -Infinity;
    return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
  });

  function Th({ label, k }: { label: string; k: SortKey }) {
    return (
      <th
        className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500 cursor-pointer hover:text-slate-800 whitespace-nowrap"
        onClick={() => toggleSort(k)}
      >
        {label} {sortKey === k ? (sortDir === "asc" ? "▲" : "▼") : ""}
      </th>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-bold">Nifty 50 Screener</h1>
          <p className="text-xs text-slate-400 mt-1">Updated {timeAgo(fetchedAt)} · Source: Yahoo Finance (~15-20min delayed)</p>
        </div>
        <input
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm w-56"
          placeholder="Search symbol or name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <Th label="Rank" k="rank" />
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">Stock</th>
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">Sector</th>
              <Th label="Score" k="screenerScore" />
              <Th label="P/E" k="trailingPE" />
              <Th label="ROE" k="returnOnEquity" />
              <Th label="3yr CAGR" k="cagr3y" />
              <Th label="Mkt Cap" k="marketCap" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((s) => (
              <tr key={s.symbol} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-3 py-2 text-slate-400 tabular-nums">{s.rank}</td>
                <td className="px-3 py-2">
                  <Link to={`/stocks/${s.symbol}`} className="font-semibold text-brand-700 hover:underline">
                    {s.symbol}
                  </Link>
                  <div className="text-xs text-slate-400 line-clamp-1">{s.name}</div>
                </td>
                <td className="px-3 py-2 text-xs text-slate-500">{s.sector}</td>
                <td className="px-3 py-2">
                  <ScoreBadge score={s.screenerScore} />
                </td>
                <td className="px-3 py-2 tabular-nums">{fmtNum(s.trailingPE, 1)}</td>
                <td className={`px-3 py-2 tabular-nums ${pctColorClass(s.returnOnEquity ? s.returnOnEquity * 100 : null)}`}>
                  {fmtFraction(s.returnOnEquity)}
                </td>
                <td className={`px-3 py-2 tabular-nums font-medium ${pctColorClass(s.cagr3y)}`}>{fmtPct(s.cagr3y)}</td>
                <td className="px-3 py-2 tabular-nums text-slate-500">{fmtCrore(s.marketCap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
