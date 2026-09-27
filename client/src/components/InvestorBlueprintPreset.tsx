import { type RefObject } from "react";
import { BarChart3, BriefcaseBusiness, CircleDot, TrendingUp } from "lucide-react";
import type { InvestorHighlight, InvestorKpiTrend, PlatformStagePerformance } from "@shared/platformBlueprint";
import BlueprintExportControls from "@/components/BlueprintExportControls";
import { KPI_STATUS_STYLE } from "@/components/BlueprintKpiProgress";
import InvestorKpiSparkline from "@/components/InvestorKpiSparkline";
import InvestorUpdateGenerator from "@/components/InvestorUpdateGenerator";

type InvestorBlueprintPresetProps = {
  targetRef: RefObject<HTMLDivElement | null>;
  highlights: InvestorHighlight[];
  trends: InvestorKpiTrend[];
  stages: PlatformStagePerformance[];
  dataMode: "planning" | "configured";
  updatedAt: Date | null;
  isAdmin: boolean;
};

export default function InvestorBlueprintPreset({ targetRef, highlights, trends, stages, dataMode, updatedAt, isAdmin }: InvestorBlueprintPresetProps) {
  return (
    <section className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8">
      <div ref={targetRef} className="relative overflow-hidden rounded-[30px] border border-cyan-300/[0.22] bg-[#07110e] p-5 shadow-[0_28px_85px_rgba(0,0,0,0.36)] sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_5%,rgba(103,232,249,0.15),transparent_26%),radial-gradient(circle_at_6%_100%,rgba(170,255,0,0.11),transparent_28%)]" />
        <div className="relative"><div className="flex flex-wrap items-start justify-between gap-5"><div><div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/[0.08] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.15em] text-cyan-100"><BriefcaseBusiness size={12} /> Investor export preset</div><h2 className="mt-4 text-4xl font-black uppercase leading-[0.88] text-white sm:text-5xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Operating traction. <span className="text-cyan-200">One page.</span></h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/58">Revenue, retention, and distribution milestones tied directly to the platform operating model—not a separate investor narrative.</p></div><div className="rounded-2xl border border-white/[0.10] bg-black/20 px-3 py-2 text-right"><p className="text-[8px] font-black uppercase tracking-[0.12em] text-white/35">Reporting state</p><p className="mt-1 text-[10px] font-black uppercase tracking-[0.1em] text-[#aaff00]">{dataMode === "configured" ? "Admin-configured performance" : "Planning baseline"}</p>{updatedAt && <p className="mt-1 text-[9px] text-white/38">Updated {updatedAt.toLocaleDateString()}</p>}</div></div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">{highlights.map((highlight, index) => { const status = KPI_STATUS_STYLE[highlight.status]; return <div key={highlight.id} className="relative overflow-hidden rounded-2xl border border-white/[0.11] bg-black/20 p-4"><div className="absolute right-[-14px] top-[-24px] h-20 w-20 rounded-full blur-2xl" style={{ background: status.color, opacity: 0.17 }} /><div className="relative"><div className="flex items-center justify-between gap-3"><p className="text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: status.color }}>{highlight.eyebrow}</p><span className="flex h-7 w-7 items-center justify-center rounded-lg border" style={{ borderColor: `${status.color}65`, background: status.background, color: status.color }}>{index === 0 ? <TrendingUp size={14} /> : index === 1 ? <CircleDot size={14} /> : <BarChart3 size={14} />}</span></div><p className="mt-4 text-[11px] font-bold text-white/74">{highlight.metric}</p><div className="mt-1 flex items-end justify-between gap-2"><p className="text-3xl font-black text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{highlight.actualLabel}</p><p className="pb-1 text-[11px] font-black" style={{ color: status.color }}>{highlight.targetLabel}</p></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full" style={{ width: `${highlight.progressPercent}%`, background: status.color }} /></div><p className="mt-3 text-[10px] leading-4 text-white/46">{highlight.supportingCopy}</p></div></div>; })}</div>

          <div className="mt-5 border-t border-white/[0.10] pt-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/[0.08] text-cyan-100"><TrendingUp size={14} /></span><div><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Monthly KPI trendline</p><p className="text-xs text-white/60">Each KPI save records a durable snapshot; sparklines show up to six recorded months.</p></div></div><span className="rounded-full border border-white/[0.11] px-2 py-1 text-[8px] font-black uppercase tracking-[0.09em] text-white/42">Actual vs target cadence</span></div><div className="mt-4 grid gap-3 md:grid-cols-3">{trends.map((trend) => <InvestorKpiSparkline key={trend.id} trend={trend} />)}</div></div>

          <div className="mt-5 grid gap-5 border-t border-white/[0.10] pt-5 lg:grid-cols-[1.2fr_0.8fr]"><div><div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#aaff00]/30 bg-[#aaff00]/[0.08] text-[#aaff00]"><BarChart3 size={14} /></span><div><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Seven-stage milestone map</p><p className="text-xs text-white/60">Current operating pace across each build plane.</p></div></div><div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">{stages.map((stage) => { const status = KPI_STATUS_STYLE[stage.status]; return <div key={stage.id} className="rounded-xl border border-white/[0.10] bg-white/[0.025] p-2"><div className="flex items-center justify-between"><span className="font-mono text-[9px] text-white/42">0{stage.id}</span><span className="h-1.5 w-1.5 rounded-full" style={{ background: status.color }} /></div><p className="mt-2 min-h-7 text-[9px] font-black uppercase leading-[0.88] text-white/75 sm:text-[10px]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{stage.shortTitle}</p><p className="mt-1 text-[9px] font-black" style={{ color: status.color }}>{stage.progressPercent}%</p></div>; })}</div></div><div className="rounded-2xl border border-white/[0.10] bg-white/[0.025] p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Investment lens</p><p className="mt-2 text-lg font-black uppercase leading-[0.92] text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Training product → intelligence → network → recurring scale.</p><p className="mt-3 text-[11px] leading-5 text-white/50">The blueprint turns platform maturity into visible operating milestones, with named owners and a clear performance scorecard.</p></div></div>

          <InvestorUpdateGenerator isAdmin={isAdmin} />
        </div>
      </div>
      <div className="mt-3 flex justify-end"><BlueprintExportControls targetRef={targetRef} basename="cone-drill-investor-blueprint-one-page" label="Investor export" /></div>
    </section>
  );
}
