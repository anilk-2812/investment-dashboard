import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Meta } from "../lib/types";

export default function MethodologyPage() {
  const [meta, setMeta] = useState<Meta | null>(null);
  useEffect(() => {
    api.get<Meta>("/meta").then(setMeta);
  }, []);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-lg font-bold">Methodology &amp; Data Sources</h1>
        <p className="text-sm text-slate-500 mt-1">How the numbers on this dashboard are actually computed.</p>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-2">What this tool is — and isn't</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          This is a rules-based screener: it ranks Nifty 50 stocks and a set of equity mutual funds against each
          other on transparent, historical and fundamental criteria. <strong>It does not predict future returns.</strong> No
          tool honestly can — past performance and current fundamentals are not guarantees of what happens over the
          next 3-5 years. Treat a high score as "worth researching further," never as a buy signal. This is not
          personalized financial advice, and I am not a SEBI-registered investment advisor.
        </p>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-3">Stock screener score</h2>
        <p className="text-sm text-slate-600 mb-3">
          Each stock's score is a weighted average of its <strong>percentile rank</strong> against the other 49 Nifty
          50 stocks on these factors. A factor with missing data for a stock is excluded from that stock's score
          (not treated as zero), and the remaining weights are renormalized.
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-400 uppercase">
              <th className="py-1">Factor</th>
              <th className="py-1">Weight</th>
              <th className="py-1">Direction</th>
            </tr>
          </thead>
          <tbody>
            {meta?.scoringFactors.map((f) => (
              <tr key={f.key} className="border-t border-slate-100">
                <td className="py-1.5">{f.label}</td>
                <td className="py-1.5">{Math.round(f.weight * 100)}%</td>
                <td className="py-1.5 text-slate-500">{f.higherIsBetter ? "Higher is better" : "Lower is better"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-2">Mutual fund ranking</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Funds are grouped into categories (Large Cap, Mid Cap, Small Cap, Flexi Cap, Multi Cap, ELSS, Aggressive
          Hybrid) based on AMFI's own official category label for each scheme — not guessed from the fund's name.
          Only <strong>Direct Plan, Growth option</strong> schemes are included (lowest expense ratio, no dividend
          payout distorting the NAV curve). Within each category, funds are ranked by 3-year CAGR, tie-broken by
          5-year CAGR. Every category shows every matching fund from the official AMFI list — nothing is
          hand-curated or filtered to favor particular fund houses.
        </p>
      </div>

      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-2">Data sources</h2>
        <dl className="text-sm space-y-2">
          {meta &&
            Object.entries(meta.sources).map(([key, val]) => (
              <div key={key} className="flex gap-2">
                <dt className="text-slate-400 w-40 shrink-0">{key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())}</dt>
                <dd className="text-slate-700">{val}</dd>
              </div>
            ))}
        </dl>
        <p className="text-xs text-slate-400 mt-4">
          Stock quotes and fundamentals come from Yahoo Finance's public (unofficial) endpoints — there is no
          official free real-time NSE/BSE API for retail use. True tick-by-tick live data requires a paid broker API
          (e.g. Zerodha Kite Connect, Upstox) with your own credentials, which this build does not have.
        </p>
      </div>
    </div>
  );
}
