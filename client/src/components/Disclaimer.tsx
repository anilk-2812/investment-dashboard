export default function Disclaimer() {
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 text-xs">
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-start gap-2">
        <span aria-hidden="true">⚠</span>
        <p>
          <strong>This is an educational screening tool, not investment advice.</strong> Scores rank stocks/funds by
          transparent historical and fundamental criteria — they do not predict future returns, and past performance
          is not indicative of future results. I am not a SEBI-registered investment advisor. Stock quotes are
          sourced from Yahoo Finance and typically run 15–20 minutes delayed; mutual fund data comes from AMFI's
          official NAV feed. Do your own research, or consult a registered advisor, before investing.
        </p>
      </div>
    </div>
  );
}
