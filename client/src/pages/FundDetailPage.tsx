import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Fund } from "../lib/types";
import { fmtPct, pctColorClass } from "../lib/format";
import LineChart from "../components/LineChart";

export default function FundDetailPage() {
  const { schemeCode } = useParams();
  const [fund, setFund] = useState<Fund | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Fund>(`/funds/${schemeCode}`)
      .then(setFund)
      .catch(() => setError("Fund not found."));
  }, [schemeCode]);

  if (error) return <div className="text-sm text-red-600">{error}</div>;
  if (!fund) return <p className="text-sm text-slate-500">Loading…</p>;

  const history = (fund.navHistory || []).map((p, i) => ({ x: i, y: p.nav }));
  const first = fund.navHistory?.[0];
  const last = fund.navHistory?.[fund.navHistory.length - 1];

  return (
    <div className="space-y-5">
      <Link to="/funds" className="text-xs text-brand-600 hover:underline">
        ← All funds
      </Link>

      <div className="card p-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-lg font-bold">{fund.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{fund.amc} · {fund.categoryLabel}</p>
            <p className="text-xs text-slate-400 mt-1">
              Rank #{fund.categoryRank} of {fund.categorySize} in category · Scheme code {fund.schemeCode}
              {fund.isin ? ` · ISIN ${fund.isin}` : ""}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold tabular-nums">₹{fund.currentNav?.toFixed(2)}</div>
            <div className="text-xs text-slate-400">NAV as of {fund.navDate}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-5">
          <h2 className="text-sm font-semibold mb-3">NAV history (~1yr, daily)</h2>
          <LineChart points={history} startLabel={first?.date} endLabel={last?.date} />
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-3">Historical CAGR</h2>
          <div className="space-y-3">
            <CagrRow label="1 year" value={fund.cagr1y} />
            <CagrRow label="3 years" value={fund.cagr3y} />
            <CagrRow label="5 years" value={fund.cagr5y} />
          </div>
          {!fund.cagr5y && (
            <p className="text-xs text-slate-400 mt-3">
              5yr figure unavailable — this fund likely doesn't have 5 years of NAV history yet, not a data error.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function CagrRow({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>
      <span className={`text-lg font-bold tabular-nums ${pctColorClass(value)}`}>{fmtPct(value)}</span>
    </div>
  );
}
