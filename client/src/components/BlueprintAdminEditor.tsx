import { useState } from "react";
import { Loader2, RotateCcw, Save, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import type { PlatformStagePerformance } from "@shared/platformBlueprint";
import { trpc } from "@/lib/trpc";

type BlueprintAdminEditorProps = {
  stage: PlatformStagePerformance;
  accentColor: string;
  onClose: () => void;
};

export default function BlueprintAdminEditor({ stage, accentColor, onClose }: BlueprintAdminEditorProps) {
  const utils = trpc.useUtils();
  const [owner, setOwner] = useState(stage.accountableOwner);
  const [mandate, setMandate] = useState(stage.ownerMandate);
  const [kpis, setKpis] = useState(() => stage.kpiTargets.map((kpi) => ({ ...kpi, targetInput: String(kpi.targetValue), actualInput: String(kpi.actualValue) })));
  const updateStage = trpc.platformBlueprint.updateStage.useMutation();
  const updateKpi = trpc.platformBlueprint.updateKpi.useMutation();
  const resetStage = trpc.platformBlueprint.resetStage.useMutation();
  const isSaving = updateStage.isPending || updateKpi.isPending || resetStage.isPending;

  const refresh = async () => {
    await utils.platformBlueprint.dashboard.invalidate();
  };

  const saveStage = async () => {
    try {
      await updateStage.mutateAsync({ stageId: stage.id, accountableOwner: owner.trim(), ownerMandate: mandate.trim() });
      await refresh();
      toast.success("Accountable owner saved.");
    } catch (error) {
      console.error("[Blueprint admin]", error);
      toast.error("Owner update could not be saved.");
    }
  };

  const saveKpi = async (index: number) => {
    const kpi = kpis[index];
    if (!kpi) return;
    const targetValue = Number(kpi.targetInput);
    const actualValue = Number(kpi.actualInput);
    if (!Number.isFinite(targetValue) || !Number.isFinite(actualValue) || targetValue < 0 || actualValue < 0) {
      toast.error("Enter valid non-negative values for target and actual performance.");
      return;
    }
    try {
      await updateKpi.mutateAsync({ stageId: stage.id, kpiKey: kpi.key, targetValue, actualValue, cadence: kpi.cadence, dataSource: kpi.dataSource });
      await refresh();
      toast.success(`${kpi.metric} saved.`);
    } catch (error) {
      console.error("[Blueprint admin]", error);
      toast.error("KPI update could not be saved.");
    }
  };

  const restoreDefaults = async () => {
    try {
      await resetStage.mutateAsync({ stageId: stage.id });
      await refresh();
      toast.success("Stage restored to the planning baseline.");
      onClose();
    } catch (error) {
      console.error("[Blueprint admin]", error);
      toast.error("Defaults could not be restored.");
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-white/[0.13] bg-black/30 p-4"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg border" style={{ borderColor: `${accentColor}66`, background: `${accentColor}16`, color: accentColor }}><SlidersHorizontal size={15} /></span><div><p className="text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: accentColor }}>Administrator edit mode</p><p className="text-[10px] text-white/45">Changes update the investor scorecard immediately.</p></div></div><button onClick={onClose} className="text-[9px] font-black uppercase tracking-[0.1em] text-white/45 hover:text-white">Close</button></div>
      <div className="mt-4 space-y-3"><label className="block"><span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/42">Accountable owner</span><input value={owner} onChange={(event) => setOwner(event.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-white/[0.12] bg-white/[0.045] px-3 text-sm font-bold text-white outline-none transition focus:border-white/35" /></label><label className="block"><span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/42">Owner mandate</span><textarea value={mandate} onChange={(event) => setMandate(event.target.value)} rows={3} className="mt-1.5 w-full resize-y rounded-xl border border-white/[0.12] bg-white/[0.045] p-3 text-xs leading-5 text-white/78 outline-none transition focus:border-white/35" /></label><button disabled={isSaving} onClick={saveStage} className="flex h-9 w-full items-center justify-center gap-2 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] text-black transition disabled:opacity-55" style={{ background: accentColor }}>{updateStage.isPending ? <Loader2 className="animate-spin" size={13} /> : <Save size={13} />} Save owner</button></div>
      <div className="mt-5 border-t border-white/[0.10] pt-4"><p className="text-[9px] font-black uppercase tracking-[0.12em] text-white/42">KPI scorecard inputs</p><div className="mt-3 space-y-3">{kpis.map((kpi, index) => <div key={kpi.key} className="rounded-xl border border-white/[0.10] bg-white/[0.025] p-3"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-bold text-white/82">{kpi.metric}</p><p className="mt-0.5 text-[9px] font-black uppercase tracking-[0.08em] text-white/37">{kpi.unit} · {kpi.direction === "lower" ? "lower is stronger" : "higher is stronger"}</p></div><button disabled={isSaving} onClick={() => saveKpi(index)} className="flex h-7 items-center gap-1 rounded-lg border px-2 text-[9px] font-black uppercase tracking-[0.08em] disabled:opacity-55" style={{ borderColor: `${accentColor}68`, color: accentColor }}>{updateKpi.isPending ? <Loader2 className="animate-spin" size={11} /> : <Save size={11} />} Save</button></div><div className="mt-3 grid grid-cols-2 gap-2"><label><span className="text-[8px] font-black uppercase tracking-[0.1em] text-white/36">Target</span><input type="number" min="0" step="any" value={kpi.targetInput} onChange={(event) => setKpis((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, targetInput: event.target.value } : item))} className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-black/25 px-2 text-sm font-bold text-white outline-none focus:border-white/35" /></label><label><span className="text-[8px] font-black uppercase tracking-[0.1em] text-white/36">Actual</span><input type="number" min="0" step="any" value={kpi.actualInput} onChange={(event) => setKpis((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, actualInput: event.target.value } : item))} className="mt-1 h-9 w-full rounded-lg border border-white/[0.12] bg-black/25 px-2 text-sm font-bold text-white outline-none focus:border-white/35" /></label></div><div className="mt-2 grid grid-cols-2 gap-2"><label><span className="text-[8px] font-black uppercase tracking-[0.1em] text-white/36">Cadence</span><input value={kpi.cadence} onChange={(event) => setKpis((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, cadence: event.target.value } : item))} className="mt-1 h-8 w-full rounded-lg border border-white/[0.12] bg-black/25 px-2 text-[10px] font-bold text-white outline-none focus:border-white/35" /></label><label><span className="text-[8px] font-black uppercase tracking-[0.1em] text-white/36">Source</span><input value={kpi.dataSource} onChange={(event) => setKpis((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, dataSource: event.target.value } : item))} className="mt-1 h-8 w-full rounded-lg border border-white/[0.12] bg-black/25 px-2 text-[10px] font-bold text-white outline-none focus:border-white/35" /></label></div></div>)}</div></div>
      <button disabled={isSaving} onClick={restoreDefaults} className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] text-[9px] font-black uppercase tracking-[0.09em] text-white/58 transition hover:border-white/30 hover:text-white disabled:opacity-55"><RotateCcw size={12} /> Restore stage baseline</button>
    </div>
  );
}
