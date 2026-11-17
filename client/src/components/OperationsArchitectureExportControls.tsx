import React, { useState, type RefObject } from "react";
import { FileImage, FileText, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ARCHITECTURE_AUDIENCES, getAudienceKpis, type ArchitectureReportContext, type ExportAudience } from "@shared/architectureExports";
import { exportArchitectureAudience } from "@/lib/architectureAudienceExport";
import { Button } from "@/components/ui/button";

export default function OperationsArchitectureExportControls({ targetRef, context, onAudienceChange, loading = false, error = false }: {
  targetRef: RefObject<HTMLElement | null>;
  context: ArchitectureReportContext;
  onAudienceChange: (audience: ExportAudience) => void;
  loading?: boolean;
  error?: boolean;
}) {
  const [activeFormat, setActiveFormat] = useState<"png" | "pdf" | null>(null);
  const preset = ARCHITECTURE_AUDIENCES.find(item => item.id === context.audience)!;
  const kpis = getAudienceKpis(context.stages, context.audience);
  const disabled = activeFormat !== null || loading || error;
  async function download(format: "png" | "pdf") {
    if (!targetRef.current || disabled) return;
    setActiveFormat(format);
    try {
      await exportArchitectureAudience(targetRef.current, format, { ...context, capturedAt: Date.now() });
      toast.success(`${preset.label} ${format.toUpperCase()} downloaded.`);
    } catch (err) {
      console.error("[Architecture audience export]", err);
      toast.error("Export failed. Please retry after the view finishes loading.");
    } finally { setActiveFormat(null); }
  }
  return (
    <section aria-label="Audience export studio" className="rounded-3xl border border-cyan-300/20 bg-[#0b120e] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">Audience export studio</p><h2 className="mt-2 text-3xl font-black uppercase" style={{fontFamily: "Barlow Condensed, sans-serif"}}>One architecture. Three perspectives.</h2></div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => download("png")} disabled={disabled} aria-label="Download current operations architecture as PNG">{activeFormat === "png" ? <Loader2 className="animate-spin" /> : <FileImage />} PNG</Button>
          <Button onClick={() => download("pdf")} disabled={disabled} className="bg-cyan-200 text-black hover:bg-cyan-100" aria-label="Download current operations architecture as PDF">{activeFormat === "pdf" ? <Loader2 className="animate-spin" /> : <FileText />} Branded PDF</Button>
        </div>
      </div>
      <div role="group" aria-label="Export audience" className="mt-5 grid gap-2 sm:grid-cols-3">
        {ARCHITECTURE_AUDIENCES.map(item => <button key={item.id} disabled={activeFormat !== null} onClick={() => onAudienceChange(item.id)} aria-pressed={context.audience === item.id} className="rounded-2xl border p-4 text-left transition duration-150 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200" style={{borderColor: context.audience === item.id ? item.color : "#ffffff1a", background: context.audience === item.id ? `${item.color}12` : "transparent"}}><span className="font-bold" style={{color: item.color}}>{item.label}</span><p className="mt-1 text-xs leading-5 text-white/60">{item.description}</p></button>)}
      </div>
      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-white/60"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-cyan-200" />PDF package: branded cover, current 3D map, and audience KPI scorecard. PNG includes branding and KPI context. No video rendering.</p>
      <div aria-live="polite" className="mt-4">
        {loading ? <p className="text-sm text-white/60">Loading the current scorecard…</p> : error ? <p className="text-sm text-red-300">Scorecard unavailable. Exports are disabled to avoid reporting stale or invented metrics.</p> : <>
          <p className="text-xs text-amber-200">{context.dataMode === "planning" ? "Planning baseline — illustrative actuals, not verified operating results." : "Administrator-configured KPI inputs — not independently verified telemetry."}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{kpis.map(kpi => <div key={`${kpi.stageTitle}:${kpi.key}`} className="rounded-xl border border-white/10 bg-black/20 p-3"><p className="text-xs text-white/60">{kpi.metric}</p><p className="mt-1 text-xl font-bold text-white">{kpi.actualLabel} <span className="text-xs font-normal text-white/50">/ {kpi.targetLabel}</span></p><div role="progressbar" aria-label={kpi.metric} aria-valuemin={0} aria-valuemax={100} aria-valuenow={kpi.progressPercent} className="mt-2 h-1.5 overflow-hidden rounded bg-white/10"><div className="h-full rounded" style={{width: `${kpi.progressPercent}%`, background: kpi.status === "on_track" ? "#aaff00" : kpi.status === "watch" ? "#fbbf24" : "#fb7185"}} /></div><p className="mt-2 text-[10px] text-white/55">{kpi.status.replaceAll("_", " ")} · {kpi.dataSource}</p></div>)}</div>
        </>}
      </div>
      {activeFormat && <p role="status" className="mt-3 text-sm text-cyan-200">Preparing {preset.label.toLowerCase()} {activeFormat.toUpperCase()}… Keep this view open.</p>}
    </section>
  );
}
