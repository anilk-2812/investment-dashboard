import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Stock } from "../lib/types";
import { fmtCrore, fmtFraction, fmtInr, fmtNum, fmtPct, pctColorClass } from "../lib/format";
import { ScoreBadge, ScoreBar } from "../components/ScoreBadge";
import LineChart from "../components/LineChart";

export default function StockDetailPage() {
  const { symbol } = useParams();
  const [stock, setStock] = useState<Stock | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Stock>(`/stocks/${symbol}`)
      .then(setStock)
      .catch(() => setError("Stock not found."));
  }, [symbol]);

  if (error) return <div className="text-sm text-red-600">{error}</div>;
  if (!stock) return <p className="text-sm text-slate-500">Loading…</p>;

  const history = (stock.priceHistory || []).map((p) => ({ x: p.t, y: p.close }));

  return (
    <div className="space-y-5">
      <Link to="/stocks" className="text-xs text-brand-600 hover:underline">
        ← All stocks
      </Link>

      <div className="card p-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{stock.symbol}</h1>
              <span className="text-sm text-slate-500">{stock.name}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{stock.sector} · Rank #{stock.rank} of 50</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold tabular-nums">{fmtInr(stock.currentPrice)}</div>
            <div className="text-xs text-slate-400">
              52wk: {fmtNum(stock.fiftyTwoWeekLow, 0)} – {fmtNum(stock.fiftyTwoWeekHigh, 0)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-5">
          <h2 className="text-sm font-semibold mb-3">Price history (5yr, monthly)</h2>
          <LineChart points={history} />
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold">Screener Score</h2>
            <ScoreBadge score={stock.screenerScore} />
          </div>
          <p className="text-xs text-slate-400 mb-3">
            Weighted percentile rank vs. the rest of the Nifty 50, based on {stock.scoreCoverage < 100 ? "the factors with available data" : "all factors below"}.
          </p>
          <div className="space-y-3">
            {stock.scoreBreakdown.map((f) => (
              <div key={f.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-600">{f.label}</span>
                  <span className="font-medium tabular-nums">
                    {f.raw === null ? "N/A" : f.isPercent ? fmtFraction(f.raw) : fmtNum(f.raw, 1)}
                  </span>
                </div>
                <ScoreBar score={f.percentile} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-4">Key metrics</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <Metric label="P/E (trailing)" value={fmtNum(stock.trailingPE, 1)} />
          <Metric label="P/E (forward)" value={fmtNum(stock.forwardPE, 1)} />
          <Metric label="P/B" value={fmtNum(stock.priceToBook, 1)} />
          <Metric label="PEG" value={fmtNum(stock.pegRatio, 2)} />
          <Metric label="ROE" value={fmtFraction(stock.returnOnEquity)} colorClass={pctColorClass(stock.returnOnEquity ? stock.returnOnEquity * 100 : null)} />
          <Metric label="Debt/Equity" value={fmtNum(stock.debtToEquity, 1)} />
          <Metric label="Revenue growth (YoY)" value={fmtFraction(stock.revenueGrowth)} colorClass={pctColorClass(stock.revenueGrowth ? stock.revenueGrowth * 100 : null)} />
          <Metric label="Earnings growth (YoY)" value={fmtFraction(stock.earningsGrowth)} colorClass={pctColorClass(stock.earningsGrowth ? stock.earningsGrowth * 100 : null)} />
          <Metric label="Profit margin" value={fmtFraction(stock.profitMargins)} />
          <Metric label="Market cap" value={fmtCrore(stock.marketCap)} />
          <Metric label="1yr CAGR" value={fmtPct(stock.cagr1y)} colorClass={pctColorClass(stock.cagr1y)} />
          <Metric label="5yr CAGR" value={fmtPct(stock.cagr5y)} colorClass={pctColorClass(stock.cagr5y)} />
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, colorClass }: { label: string; value: string; colorClass?: string }) {
  return (
    <div>
      <div className="text-xs text-slate-400">{label}</div>
      <div className={`font-semibold tabular-nums ${colorClass || ""}`}>{value}</div>
    </div>
  );
}
