interface Point {
  x: number;
  y: number;
}

export default function LineChart({
  points,
  height = 160,
  startLabel,
  endLabel,
}: {
  points: Point[];
  height?: number;
  startLabel?: string;
  endLabel?: string;
}) {
  if (points.length < 2) {
    return <div className="text-xs text-slate-400 py-8 text-center">Not enough price history yet.</div>;
  }
  const width = 600;
  const pad = 6;
  const ys = points.map((p) => p.y);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const range = maxY - minY || 1;
  const xs = points.map((p) => p.x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const rangeX = maxX - minX || 1;

  const scaled = points.map((p) => ({
    x: pad + ((p.x - minX) / rangeX) * (width - pad * 2),
    y: pad + (1 - (p.y - minY) / range) * (height - pad * 2),
  }));

  const linePath = scaled.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${scaled[scaled.length - 1].x.toFixed(1)},${height - pad} L${scaled[0].x.toFixed(
    1
  )},${height - pad} Z`;

  const trendUp = points[points.length - 1].y >= points[0].y;
  const stroke = trendUp ? "#0f6b58" : "#dc2626";
  const fill = trendUp ? "rgba(15,107,88,0.08)" : "rgba(220,38,38,0.08)";

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none">
        <path d={areaPath} fill={fill} stroke="none" />
        <path d={linePath} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={scaled[scaled.length - 1].x} cy={scaled[scaled.length - 1].y} r={3.5} fill={stroke} />
      </svg>
      <div className="flex justify-between text-[11px] text-slate-400 mt-1">
        <span>{startLabel}</span>
        <span>
          Range: {minY.toFixed(1)} – {maxY.toFixed(1)}
        </span>
        <span>{endLabel}</span>
      </div>
    </div>
  );
}
