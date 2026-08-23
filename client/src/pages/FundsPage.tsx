import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Fund, Meta } from "../lib/types";
import { fmtPct, pctColorClass, timeAgo } from "../lib/format";

type SortKey = "categoryRank" | "cagr1y" | "cagr3y" | "cagr5y";

export default function FundsPage() {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ key: string; label: string }[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("LARGE_CAP");
  const [sortKey, setSortKey] = useState<SortKey>("categoryRank");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.get<Meta>("/meta").then((m) => setCategories(m.fundCategories));
  }, []);

  useEffect(() => {
    api.get<{ funds: Fund[]; fetchedAt: string }>(`/funds?category=${activeCategory}`).then((r) => {
      setFunds(r.funds);
      setFetchedAt(r.fetchedAt);
    });
  }, [activeCategory]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setSortDir(key === "categoryRank" ? "asc" : "desc");
    }
  }

  const filtered = funds.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()) || f.amc.toLowerCase().includes(query.toLowerCase()));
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
      <div>
        <h1 className="text-lg font-bold">Mutual Fund Screener</h1>
        <p className="text-xs text-slate-400 mt-1">
          Updated {timeAgo(fetchedAt)} · Direct-Growth plans only · Source: AMFI official NAV feed
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {categories.map((c) => (
          <button
            key={c.key}
            onClick={() => setActiveCategory(c.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              activeCategory === c.key ? "bg-brand-500 text-white border-brand-500" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
            }`}
          >
            {c.label}
          </button>
        ))}
        <input
          className="ml-auto rounded-md border border-slate-300 px-3 py-1.5 text-sm w-52"
          placeholder="Search fund or AMC…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <Th label="Rank" k="categoryRank" />
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">Fund</th>
              <th className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">AMC</th>
              <Th label="1yr CAGR" k="cagr1y" />
              <Th label="3yr CAGR" k="cagr3y" />
              <Th label="5yr CAGR" k="cagr5y" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((f) => (
              <tr key={f.schemeCode} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-3 py-2 text-slate-400 tabular-nums">{f.categoryRank}/{f.categorySize}</td>
                <td className="px-3 py-2">
                  <Link to={`/funds/${f.schemeCode}`} className="font-medium text-brand-700 hover:underline">
                    {f.name.replace(/direct plan.*$/i, "").trim()}
                  </Link>
                </td>
                <td className="px-3 py-2 text-xs text-slate-500">{f.amc}</td>
                <td className={`px-3 py-2 tabular-nums ${pctColorClass(f.cagr1y)}`}>{fmtPct(f.cagr1y)}</td>
                <td className={`px-3 py-2 tabular-nums font-medium ${pctColorClass(f.cagr3y)}`}>{fmtPct(f.cagr3y)}</td>
                <td className={`px-3 py-2 tabular-nums ${pctColorClass(f.cagr5y)}`}>{fmtPct(f.cagr5y)}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-xs text-slate-400">
                  No funds match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
