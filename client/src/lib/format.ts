export function fmtPct(v: number | null, digits = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `${v > 0 ? "+" : ""}${v.toFixed(digits)}%`;
}

export function fmtFraction(v: number | null, digits = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return fmtPct(v * 100, digits);
}

export function fmtNum(v: number | null, digits = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return v.toFixed(digits);
}

export function fmtInr(v: number | null): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(v);
}

export function fmtCrore(v: number | null): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  const crore = v / 1e7;
  if (crore >= 100000) return `₹${(crore / 100000).toFixed(2)}L Cr`;
  return `₹${crore.toLocaleString("en-IN", { maximumFractionDigits: 0 })} Cr`;
}

export function pctColorClass(v: number | null): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "text-slate-400";
  return v >= 0 ? "pos" : "neg";
}

export function timeAgo(iso: string | null): string {
  if (!iso) return "never";
  const ms = Date.now() - new Date(iso).getTime();
  const mins = Math.round(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}
