import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { Fund, Meta, Stock } from "../lib/types";
import { fmtNum, fmtPct, pctColorClass, timeAgo } from "../lib/format";
import { ScoreBadge } from "../components/ScoreBadge";

export default function DashboardPage() {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [funds, setFunds] = useState<Fund[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);

  useEffect(() => {
    api.get<{ stocks: Stock[] }>("/stocks").then((r) => setStocks(r.stocks));
    api.get<{ funds: Fund[] }>("/funds").then((r) => setFunds(r.funds));
    api.get<Meta>("/meta").then(setMeta);
  }, []);

  const topStocks = stocks.slice(0, 8);
  const fundsByCategory = new Map<string, Fund[]>();
  funds.forEach((f) => {
    const arr = fundsByCategory.get(f.categoryKey) || [];
    if (arr.length < 3) arr.push(f);
    fundsByCategory.set(f.categoryKey, arr);
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-lg font-bold">Market Overview</h1>
        <p className="text-sm text-slate-500 mt-1">
          Nifty 50 stocks and {meta?.funds.count ?? "…"} equity mutual funds, screened on transparent factors.
        </p>
        {meta && (
          <p className="text-xs text-slate-400 mt-1">
            Stocks updated {timeAgo(meta.stocks.fetchedAt)} · Funds updated {timeAgo(meta.funds.fetchedAt)}
          </p>
        )}
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Top-screening stocks</h2>
          <Link to="/stocks" className="text-xs text-brand-600 hover:underline">
            View all 50 →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {topStocks.map((s) => (
            <Link key={s.symbol} to={`/stocks/${s.symbol}`} className="card p-4 hover:border-brand-300 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm">{s.symbol}</div>
                  <div className="text-xs text-slate-500 line-clamp-1">{s.name}</div>
                </div>
                <ScoreBadge score={s.screenerScore} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <div className="text-slate-400">P/E</div>
                  <div className="font-medium">{fmtNum(s.trailingPE, 1)}</div>
                </div>
                <div>
                  <div className="text-slate-400">3yr CAGR</div>
                  <div className={`font-medium ${pctColorClass(s.cagr3y)}`}>{fmtPct(s.cagr3y)}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Top funds by category (3yr CAGR)</h2>
          <Link to="/funds" className="text-xs text-brand-600 hover:underline">
            View all funds →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {meta?.fundCategories.map((cat) => {
            const list = fundsByCategory.get(cat.key) || [];
            return (
              <div key={cat.key} className="card p-4">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">{cat.label}</div>
                <div className="space-y-2">
                  {list.map((f) => (
                    <Link
                      key={f.schemeCode}
                      to={`/funds/${f.schemeCode}`}
                      className="flex items-center justify-between text-sm hover:bg-slate-50 rounded px-1.5 py-1 -mx-1.5"
                    >
                      <span className="line-clamp-1 pr-2">{f.name.replace(/direct plan.*$/i, "").trim()}</span>
                      <span className={`text-xs font-semibold whitespace-nowrap ${pctColorClass(f.cagr3y)}`}>
                        {fmtPct(f.cagr3y)}
                      </span>
                    </Link>
                  ))}
                  {list.length === 0 && <div className="text-xs text-slate-300">No data yet.</div>}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
