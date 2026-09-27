import { Activity, AlertTriangle, CheckCircle2, CircleDashed } from "lucide-react";
import type { BlueprintKpiStatus, PlatformKpiPerformance } from "@shared/platformBlueprint";

export const KPI_STATUS_STYLE: Record<BlueprintKpiStatus, { label: string; color: string; background: string; Icon: typeof CheckCircle2 }> = {
  on_track: { label: "On track", color: "#aaff00", background: "rgba(170,255,0,0.12)", Icon: CheckCircle2 },
  watch: { label: "Watch", color: "#fbbf24", background: "rgba(251,191,36,0.12)", Icon: CircleDashed },
  off_track: { label: "Needs focus", color: "#fb7185", background: "rgba(251,113,133,0.12)", Icon: AlertTriangle },
};

type BlueprintKpiProgressProps = {
  kpi: PlatformKpiPerformance;
  compact?: boolean;
  accentColor?: string;
};

export default function BlueprintKpiProgress({ kpi, compact = false, accentColor }: BlueprintKpiProgressProps) {
  const status = KPI_STATUS_STYLE[kpi.status];
  const Icon = status.Icon;
  const progressColor = accentColor ?? status.color;

  return (
    <div className={`rounded-2xl border border-white/[0.09] bg-white/[0.025] ${compact ? "p-3" : "p-3.5"}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-[11px] font-bold leading-4 text-white/82">{kpi.metric}</p><p className="mt-1 text-[9px] font-black uppercase tracking-[0.09em] text-white/35">{kpi.cadence} · {kpi.dataSource}</p></div>
        <span className="flex shrink-0 items-center gap-1 rounded-full border px-2 py-1 text-[8px] font-black uppercase tracking-[0.08em]" style={{ borderColor: `${status.color}62`, color: status.color, background: status.background }}><Icon size={10} /> {status.label}</span>
      </div>
      <div className="mt-3 flex items-end justify-between gap-3"><div><p className="text-[9px] font-black uppercase tracking-[0.1em] text-white/36">Actual</p><p className="mt-0.5 text-xl font-black text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{kpi.actualLabel}</p></div><div className="text-right"><p className="text-[9px] font-black uppercase tracking-[0.1em] text-white/36">Target</p><p className="mt-0.5 text-sm font-black" style={{ color: progressColor }}>{kpi.targetLabel}</p></div></div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${kpi.progressPercent}%`, background: `linear-gradient(90deg, ${status.color}, ${progressColor})` }} /></div>
      {!compact && <div className="mt-2 flex items-center gap-1.5 text-[9px] font-bold text-white/45"><Activity size={11} style={{ color: status.color }} /> {kpi.rawProgressPercent}% of target pace</div>}
    </div>
  );
}
