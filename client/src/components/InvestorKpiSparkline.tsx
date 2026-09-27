import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { InvestorKpiTrend } from "@shared/platformBlueprint";
import { KPI_STATUS_STYLE } from "@/components/BlueprintKpiProgress";

type InvestorKpiSparklineProps = {
  trend: InvestorKpiTrend;
};

function buildLinePoints(values: number[]) {
  const width = 132;
  const height = 38;
  const padding = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  return values.map((value, index) => {
    const x = padding + (index / Math.max(values.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

export default function InvestorKpiSparkline({ trend }: InvestorKpiSparklineProps) {
  const status = KPI_STATUS_STYLE[trend.status];
  const values = trend.points.map((point) => point.value);
  const line = buildLinePoints(values);
  const Icon = trend.trend === "up" ? ArrowUpRight : trend.trend === "down" ? ArrowDownRight : Minus;
  const context = trend.points.length > 1 ? `${trend.points.length} recorded months` : "First monthly snapshot";

  return (
    <div className="rounded-xl border border-white/[0.10] bg-black/20 p-3" aria-label={`${trend.metric} monthly trend`}>
      <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-[10px] font-black uppercase tracking-[0.08em] text-white/68">{trend.metric}</p><p className="mt-1 text-[9px] text-white/36">{context}</p></div><span className="flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-1 text-[8px] font-black" style={{ color: status.color, borderColor: `${status.color}58`, background: status.background }}><Icon size={10} /> {trend.deltaLabel}</span></div>
      <svg className="mt-3 h-[42px] w-full overflow-visible" viewBox="0 0 132 38" role="img" aria-label={`${trend.metric} sparkline showing ${trend.deltaLabel}`}><defs><linearGradient id={`trend-${trend.id}`} x1="0" x2="1"><stop offset="0" stopColor={status.color} stopOpacity="0.28" /><stop offset="1" stopColor={status.color} stopOpacity="1" /></linearGradient></defs><line x1="0" y1="34" x2="132" y2="34" stroke="rgba(255,255,255,0.10)" strokeWidth="1" /><polyline points={line} fill="none" stroke={`url(#trend-${trend.id})`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />{trend.points.length > 1 && <circle cx={line.split(" ").at(-1)?.split(",")[0] ?? 0} cy={line.split(" ").at(-1)?.split(",")[1] ?? 0} r="3" fill={status.color} />}</svg>
    </div>
  );
}
