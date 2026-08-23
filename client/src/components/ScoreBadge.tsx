function scoreColor(score: number | null): { bg: string; text: string; bar: string } {
  if (score === null) return { bg: "bg-slate-100", text: "text-slate-500", bar: "bg-slate-300" };
  if (score >= 70) return { bg: "bg-emerald-50", text: "text-emerald-700", bar: "bg-emerald-500" };
  if (score >= 45) return { bg: "bg-amber-50", text: "text-amber-700", bar: "bg-amber-500" };
  return { bg: "bg-red-50", text: "text-red-700", bar: "bg-red-400" };
}

export function ScoreBadge({ score }: { score: number | null }) {
  const c = scoreColor(score);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-bold ${c.bg} ${c.text}`}>
      {score === null ? "N/A" : score}
      <span className="font-normal opacity-70">/100</span>
    </span>
  );
}

export function ScoreBar({ score }: { score: number | null }) {
  const c = scoreColor(score);
  return (
    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${c.bar}`} style={{ width: `${score ?? 0}%` }} />
    </div>
  );
}
