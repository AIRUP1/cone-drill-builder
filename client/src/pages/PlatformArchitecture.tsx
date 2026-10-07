import { useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Boxes,
  CheckCircle2,
  Camera,
  ChevronRight,
  Database,
  Eye,
  Gauge,
  Layers3,
  Network,
  Pencil,
  Palette,
  Radar,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  Workflow,
  Zap,
} from "lucide-react";
import BlueprintExportControls from "@/components/BlueprintExportControls";
import BlueprintAdminEditor from "@/components/BlueprintAdminEditor";
import BlueprintKpiProgress from "@/components/BlueprintKpiProgress";
import InvestorBlueprintPreset from "@/components/InvestorBlueprintPreset";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  createDefaultPlatformPerformance,
  getArchitectureStep,
  getBuildCompletionLabel,
  getInvestorHighlights,
  getInvestorKpiTrends,
  PLATFORM_ARCHITECTURE_STEPS,
  PLATFORM_FEEDBACK_LOOP,
  PLATFORM_FOUNDATION,
} from "@/lib/platformArchitecture";

const STAGE_ICONS = [Target, Sparkles, Workflow, Radar, Network, Zap, ShieldCheck];
const FOUNDATION_ICONS = [ShieldCheck, Database, Boxes, Gauge, Layers3];

function StageNumber({ value }: { value: number }) {
  return <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-white/45">{String(value).padStart(2, "0")}</span>;
}

export default function PlatformArchitecture() {
  const [selectedStage, setSelectedStage] = useState(1);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [focusMode, setFocusMode] = useState<"flow" | "foundation" | "analytics">("flow");
  const [isEditMode, setIsEditMode] = useState(false);
  const blueprintRef = useRef<HTMLDivElement>(null);
  const investorRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const dashboardQuery = trpc.platformBlueprint.dashboard.useQuery(undefined, { refetchOnWindowFocus: false });
  const stages = dashboardQuery.data?.stages ?? createDefaultPlatformPerformance();
  const investorHighlights = dashboardQuery.data?.investorHighlights ?? getInvestorHighlights(stages);
  const investorTrends = dashboardQuery.data?.investorTrends ?? getInvestorKpiTrends(stages, []);
  const selected = stages.find((stage) => stage.id === selectedStage) ?? stages[0] ?? createDefaultPlatformPerformance()[0];
  const selectedIndex = stages.findIndex((stage) => stage.id === selected.id);
  const cameraTarget = hoveredStage ?? selectedStage;
  const cameraIndex = stages.findIndex((stage) => stage.id === cameraTarget);
  const cameraOrigin = `${((cameraIndex + 0.5) / stages.length) * 100}% 50%`;
  const StageIcon = STAGE_ICONS[selectedIndex] ?? Target;
  const progressLabel = useMemo(() => getBuildCompletionLabel(stages.length), [stages.length]);
  const isAdmin = user?.role === "admin";

  const shiftStage = (direction: number) => {
    const target = stages[(selectedIndex + direction + stages.length) % stages.length];
    if (target) setSelectedStage(target.id);
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050907] text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_9%,rgba(170,255,0,0.13),transparent_22%),radial-gradient(circle_at_92%_20%,rgba(103,232,249,0.10),transparent_20%),radial-gradient(circle_at_46%_88%,rgba(167,139,250,0.10),transparent_28%)]" />
        <div className="architecture-grid absolute inset-0 opacity-60" />
        <div className="absolute left-[9%] top-[-10%] h-[26rem] w-[26rem] rounded-full bg-[#aaff00]/[0.06] blur-[100px]" />
        <div className="absolute bottom-[-20%] right-[-8%] h-[32rem] w-[32rem] rounded-full bg-cyan-300/[0.06] blur-[110px]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.09] bg-[#050907]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1520px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/simulator" className="flex h-10 items-center gap-1.5 rounded-xl px-2 text-sm text-white/50 transition hover:bg-white/[0.05] hover:text-white"><ArrowLeft size={16} /> <span className="hidden sm:inline">Simulator</span></Link>
          <div className="h-6 w-px bg-white/[0.10]" />
          <div className="min-w-0 flex flex-1 items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#aaff00]/40 bg-[#aaff00]/10 text-[#aaff00]"><Boxes size={16} /></span><div className="min-w-0"><p className="truncate text-sm font-black uppercase tracking-[0.12em]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Platform Blueprint</p><p className="hidden text-[10px] font-bold uppercase tracking-[0.13em] text-white/35 sm:block">Cone Drill Builder · 7-stage operating system</p></div></div>
          <div className="hidden items-center gap-2 rounded-xl border border-[#aaff00]/20 bg-[#aaff00]/[0.045] px-3 py-2 text-[10px] font-black uppercase tracking-[0.1em] text-[#aaff00] xl:flex"><CheckCircle2 size={13} /> {progressLabel}</div>
          {isAdmin && <button onClick={() => setIsEditMode((current) => !current)} aria-pressed={isEditMode} className="flex h-10 items-center gap-2 rounded-xl border px-3 text-[10px] font-black uppercase tracking-[0.08em] transition" style={{ borderColor: isEditMode ? "#aaff00" : "rgba(255,255,255,0.12)", background: isEditMode ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.03)", color: isEditMode ? "#aaff00" : "rgba(255,255,255,0.6)" }}><Pencil size={13} /><span className="hidden lg:inline">{isEditMode ? "Editing" : "Edit blueprint"}</span></button>}
          <Link href="/operations-architecture" className="flex h-10 items-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-300/[0.05] px-3 text-[10px] font-black uppercase tracking-[0.08em] text-cyan-100 transition hover:border-cyan-300/55 hover:bg-cyan-300/[0.12]"><Workflow size={13} /><span className="hidden lg:inline">Operations</span></Link>
          <Link href="/style-template" className="flex h-10 items-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-300/[0.05] px-3 text-[10px] font-black uppercase tracking-[0.08em] text-cyan-100 transition hover:border-cyan-300/55 hover:bg-cyan-300/[0.12]"><Palette size={13} /><span className="hidden lg:inline">Style template</span></Link>
          <BlueprintExportControls targetRef={blueprintRef} />
          <a href="#analytics-loop" className="flex h-10 items-center gap-2 rounded-xl border border-cyan-300/25 bg-cyan-300/[0.06] px-3 text-[11px] font-black uppercase tracking-[0.08em] text-cyan-100 transition hover:border-cyan-300/55 hover:bg-cyan-300/[0.12]"><BarChart3 size={14} /><span className="hidden sm:inline">Feedback loop</span></a>
        </div>
      </header>

      <div ref={blueprintRef} className="relative overflow-hidden bg-[#050907]">
      <section className="relative mx-auto max-w-[1520px] px-4 pb-10 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid items-end gap-8 xl:grid-cols-[1fr_auto]">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#aaff00]/25 bg-[#aaff00]/[0.07] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-[#aaff00]"><Sparkles size={13} /> Cinematic 3D platform architecture</div>
            <h1 className="max-w-5xl text-5xl font-black uppercase leading-[0.83] tracking-[-0.045em] sm:text-7xl xl:text-8xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Build the rep. <span className="text-[#aaff00]">Scale the platform.</span></h1>
            <p className="mt-6 max-w-3xl text-base leading-7 text-white/60 sm:text-lg">A seven-stage operating blueprint for Cone Drill Builder—from brand and education through product intelligence, revenue, and durable operations—anchored by one shared infrastructure foundation and a continuous analytics loop.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.09] bg-[#0b1210]/75 p-2 shadow-2xl shadow-black/30 backdrop-blur-sm sm:w-[420px]">
            {(["flow", "foundation", "analytics"] as const).map((mode) => <button key={mode} onClick={() => setFocusMode(mode)} className="rounded-xl px-2 py-3 text-[10px] font-black uppercase tracking-[0.08em] transition" style={{ background: focusMode === mode ? "rgba(170,255,0,0.14)" : "transparent", color: focusMode === mode ? "#aaff00" : "rgba(255,255,255,0.42)", border: `1px solid ${focusMode === mode ? "rgba(170,255,0,0.36)" : "transparent"}` }}>{mode === "flow" ? "Build flow" : mode === "foundation" ? "Foundation" : "Feedback"}</button>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1520px] px-4 pb-6 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] border border-white/[0.11] bg-[#08100c]/85 p-4 shadow-[0_38px_90px_rgba(0,0,0,0.42)] backdrop-blur-sm sm:p-6 lg:p-8">
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#aaff00]/70 to-transparent" />
          <div className="relative grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(330px,0.72fr)]">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#aaff00]">01 — 07 · Platform build runway</p><p className="mt-1 text-sm text-white/44">Choose any stage to inspect the outcome it produces and the systems it unlocks.</p></div><span className="rounded-full border border-white/[0.10] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.11em] text-white/45">Interactive blueprint</span></div>

              <div className="relative mt-6 pb-4 pt-2" style={{ perspective: "1400px" }}>
                <div className="pointer-events-none absolute left-6 right-6 top-[69px] hidden h-px bg-gradient-to-r from-[#aaff00]/25 via-cyan-300/30 to-white/20 lg:block" />
                <motion.div
                  animate={reduceMotion ? undefined : { scale: 1.018, rotateX: -1.4, y: -2 }}
                  transition={{ type: "spring", stiffness: 170, damping: 24, mass: 0.7 }}
                  className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7"
                  style={{ transformOrigin: cameraOrigin, transformStyle: "preserve-3d" }}
                >
                  {stages.map((stage, index) => {
                    const Icon = STAGE_ICONS[index] ?? Target;
                    const isActive = selectedStage === stage.id;
                    const isCameraTarget = cameraTarget === stage.id;
                    return <motion.button key={stage.id} onClick={() => setSelectedStage(stage.id)} onMouseEnter={() => setHoveredStage(stage.id)} onMouseLeave={() => setHoveredStage(null)} onFocus={() => setHoveredStage(stage.id)} onBlur={() => setHoveredStage(null)} aria-pressed={isActive} whileHover={reduceMotion ? undefined : { y: -10, rotateX: 6, scale: 1.035 }} whileTap={{ scale: 0.98 }} animate={reduceMotion ? undefined : { z: isCameraTarget ? 48 : 0, y: isCameraTarget ? -4 : 0 }} transition={{ type: "spring", stiffness: 250, damping: 20 }} className="group relative min-h-[192px] overflow-hidden rounded-2xl border p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-[#aaff00]/70 sm:min-h-[178px] lg:min-h-[232px]" style={{ transformStyle: "preserve-3d", borderColor: isCameraTarget ? stage.color : "rgba(255,255,255,0.11)", background: isActive ? `linear-gradient(145deg, ${stage.accent}, rgba(5,9,7,0.92) 72%)` : "linear-gradient(145deg, rgba(255,255,255,0.035), rgba(5,9,7,0.65))", boxShadow: isCameraTarget ? `0 24px 50px ${stage.color}28, 0 0 0 1px ${stage.color}38, inset 0 1px 0 ${stage.color}45` : "inset 0 1px 0 rgba(255,255,255,0.04)" }}>
                      <div className="absolute -right-7 -top-8 h-24 w-24 rounded-full blur-2xl transition-opacity" style={{ background: stage.color, opacity: isActive ? 0.24 : 0.04 }} />
                      <motion.div initial={false} animate={{ opacity: isCameraTarget ? 1 : 0, scale: isCameraTarget ? 1 : 0.94 }} className="pointer-events-none absolute inset-0 rounded-2xl" style={{ border: `1px solid ${stage.color}`, boxShadow: `inset 0 0 34px ${stage.color}16` }} />
                      <div className="relative flex h-full flex-col"><div className="flex items-center justify-between"><span className="flex h-9 w-9 items-center justify-center rounded-xl border" style={{ borderColor: `${stage.color}70`, background: `${stage.color}16`, color: stage.color }}><Icon size={17} /></span><StageNumber value={stage.id} /></div><div className="mt-auto pt-5"><p className="text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: isActive ? stage.color : "rgba(255,255,255,0.40)" }}>{stage.phase}</p><h2 className="mt-1.5 text-xl font-black uppercase leading-[0.88] text-white sm:text-2xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{stage.shortTitle}</h2><p className="mt-2 hidden text-[11px] leading-4 text-white/48 lg:block">{stage.lens}</p></div></div>
                      {index < stages.length - 1 && <span className="absolute -right-[11px] top-[67px] z-20 hidden h-5 w-5 items-center justify-center rounded-full border border-white/[0.13] bg-[#0a100d] text-white/55 lg:flex"><ChevronRight size={12} /></span>}
                    </motion.button>;
                  })}
                </motion.div>
                <div className="mt-4 flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.12em] text-white/38"><Camera size={12} className="text-[#aaff00]" /> Camera locks to {(stages.find((stage) => stage.id === cameraTarget) ?? getArchitectureStep(cameraTarget)).shortTitle} on hover or selection</div>
              </div>
              <div className="mt-2 grid gap-3 md:grid-cols-3"><div className="rounded-2xl border border-[#aaff00]/18 bg-[#aaff00]/[0.04] p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-[#aaff00]">North star</p><p className="mt-2 text-sm font-bold leading-5 text-white/74">Make each athlete&apos;s next rep more informed than the last.</p></div><div className="rounded-2xl border border-cyan-300/16 bg-cyan-300/[0.035] p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-cyan-200">Experience plane</p><p className="mt-2 text-sm font-bold leading-5 text-white/74">Athletes, coaches, teams, and partners share a consistent training surface.</p></div><div className="rounded-2xl border border-violet-300/16 bg-violet-300/[0.035] p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-violet-200">Decision plane</p><p className="mt-2 text-sm font-bold leading-5 text-white/74">Signals become measurable product, coaching, and operating decisions.</p></div></div>
            </div>

            <motion.aside key={selected.id} initial={reduceMotion ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className="relative overflow-hidden rounded-3xl border p-5 sm:p-6" style={{ borderColor: `${selected.color}60`, background: `linear-gradient(150deg, ${selected.accent}, rgba(8,15,11,0.94) 46%, rgba(6,9,7,0.98))`, boxShadow: `0 22px 55px ${selected.color}10` }}>
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full blur-3xl" style={{ background: selected.color, opacity: 0.16 }} />
              <div className="relative"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.15em]" style={{ color: selected.color }}>Selected platform stage</p><div className="mt-3 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border" style={{ borderColor: `${selected.color}70`, background: `${selected.color}18`, color: selected.color }}><StageIcon size={22} /></span><div><p className="text-[10px] font-black uppercase tracking-[0.14em] text-white/44"><StageNumber value={selected.id} /> · {selected.phase}</p><h2 className="mt-0.5 text-3xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{selected.title}</h2></div></div></div><div className="flex gap-1"><button onClick={() => shiftStage(-1)} aria-label="Previous blueprint stage" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] text-white/50 transition hover:border-white/35 hover:text-white"><ArrowLeft size={14} /></button><button onClick={() => shiftStage(1)} aria-label="Next blueprint stage" className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] text-white/50 transition hover:border-white/35 hover:text-white"><ArrowRight size={14} /></button></div></div>
                <p className="mt-6 text-sm leading-6 text-white/66">{selected.description}</p>
                <div className="mt-5 rounded-2xl border border-white/[0.10] bg-black/20 p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: selected.color }}>Primary output</p><p className="mt-1.5 text-base font-bold text-white/86">{selected.output}</p></div>
                <div className="mt-4 rounded-2xl border border-white/[0.10] bg-black/20 p-4"><div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border" style={{ borderColor: `${selected.color}55`, background: `${selected.color}12`, color: selected.color }}><UserRound size={16} /></span><div><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Accountable owner</p><p className="mt-1 text-sm font-bold text-white/88">{selected.accountableOwner}</p><p className="mt-1 text-[11px] leading-4 text-white/50">{selected.ownerMandate}</p></div></div></div>
                <div className="mt-4"><div className="flex items-center justify-between gap-3"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">KPI performance</p><span className="rounded-full border px-2 py-1 text-[8px] font-black uppercase tracking-[0.1em]" style={{ borderColor: `${selected.color}42`, color: selected.color }}>{dashboardQuery.data?.dataMode === "configured" ? "Live scorecard" : "Planning baseline"}</span></div><div className="mt-2 grid gap-2">{selected.kpiTargets.map((kpi) => <BlueprintKpiProgress key={kpi.key} kpi={kpi} accentColor={selected.color} />)}</div></div>
                {isEditMode && isAdmin && <BlueprintAdminEditor stage={selected} accentColor={selected.color} onClose={() => setIsEditMode(false)} />}
                <div className="mt-5"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Connected capabilities</p><div className="mt-2 flex flex-wrap gap-2">{selected.capabilityIds.map((capability) => <span key={capability} className="rounded-full border px-2.5 py-1 text-[10px] font-bold" style={{ borderColor: `${selected.color}44`, background: `${selected.color}10`, color: selected.color }}>{capability}</span>)}</div></div>
                <div className="mt-5 border-t border-white/[0.10] pt-4"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Unlocks next</p><p className="mt-1.5 text-sm leading-5 text-white/70">{selected.enables}</p></div>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      <InvestorBlueprintPreset
        targetRef={investorRef}
        highlights={investorHighlights}
        trends={investorTrends}
        stages={stages}
        dataMode={dashboardQuery.data?.dataMode ?? "planning"}
        updatedAt={dashboardQuery.data?.updatedAt ?? null}
        isAdmin={isAdmin}
      />

      <section className="mx-auto max-w-[1520px] px-4 py-3 sm:px-6 lg:px-8"><figure className="overflow-hidden rounded-[26px] border border-white/[0.10] bg-[#09100c] p-3 shadow-[0_18px_50px_rgba(0,0,0,0.22)] sm:p-5"><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><figcaption><p className="text-[9px] font-black uppercase tracking-[0.14em] text-[#aaff00]">Infrastructure build guide</p><p className="mt-1 text-xs text-white/52">A step-by-step system image for the seven-stage platform, shared foundation, and measurement loop.</p></figcaption><span className="rounded-full border border-white/[0.12] px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.09em] text-white/46">Presentation asset</span></div><img src="/manus-storage/cone-drill-infrastructure-build-guide_301eae01.png" alt="Cone Drill Builder platform infrastructure build guide with seven stages, shared foundation, execution sequence, and analytics loop" className="w-full rounded-xl border border-white/[0.08] bg-white object-contain" loading="lazy" /></figure></section>

      <section className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(380px,0.85fr)]">
          <section className={`rounded-[28px] border p-5 sm:p-7 ${focusMode === "foundation" ? "border-cyan-300/45 bg-cyan-300/[0.055]" : "border-white/[0.10] bg-[#08100c]/75"}`}>
            <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-200">Infrastructure foundation</p><h2 className="mt-2 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>The systems beneath every rep.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/55">The platform does not scale as a stack of features. It scales when identity, data, media, commerce, and delivery make every experience dependable.</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/[0.08] text-cyan-200"><Layers3 size={19} /></span></div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{PLATFORM_FOUNDATION.map((layer, index) => { const Icon = FOUNDATION_ICONS[index] ?? Boxes; return <div key={layer.id} className="relative overflow-hidden rounded-2xl border border-white/[0.10] bg-black/20 p-4"><div className="absolute inset-x-4 top-0 h-px" style={{ background: layer.color }} /><span className="flex h-9 w-9 items-center justify-center rounded-xl border" style={{ borderColor: `${layer.color}65`, background: `${layer.color}14`, color: layer.color }}><Icon size={16} /></span><h3 className="mt-4 text-xl font-black uppercase leading-[0.9]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{layer.title}</h3><p className="mt-2 text-[11px] leading-5 text-white/48">{layer.description}</p></div>; })}</div>
          </section>

          <section id="analytics-loop" className={`relative overflow-hidden rounded-[28px] border p-5 sm:p-7 ${focusMode === "analytics" ? "border-violet-300/50 bg-violet-300/[0.055]" : "border-white/[0.10] bg-[#0d0a12]/75"}`}>
            <div className="absolute -right-16 -top-14 h-48 w-48 rounded-full bg-violet-400/10 blur-3xl" />
            <div className="relative"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-violet-200">Analytics feedback loop</p><h2 className="mt-2 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Measure the motion. <span className="text-violet-200">Improve the system.</span></h2></div><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-300/[0.08] text-violet-200"><RefreshCw size={18} /></span></div>
              <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:grid-cols-4 sm:gap-3">{PLATFORM_FEEDBACK_LOOP.map((item, index) => <div key={item.id} className="contents"><div className="rounded-2xl border border-violet-300/[0.18] bg-black/20 p-3 sm:p-4"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-300/[0.12] text-[11px] font-black text-violet-100">0{index + 1}</span><p className="mt-3 text-sm font-black uppercase leading-[0.95]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{item.title}</p><p className="mt-1.5 text-[10px] leading-4 text-white/46">{item.description}</p></div>{index < PLATFORM_FEEDBACK_LOOP.length - 1 && <ArrowDownRight className="hidden text-violet-200/60 sm:block" size={16} />}</div>)}</div>
              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-violet-300/[0.17] bg-violet-300/[0.045] p-3"><Eye size={16} className="shrink-0 text-violet-200" /><p className="text-xs leading-5 text-violet-100/75">The loop returns evidence to brand, content, product, and operating decisions—so each release earns the next layer of scale.</p></div>
            </div>
          </section>
        </div>
      </section>

      <section className="mx-auto max-w-[1520px] px-4 pb-12 pt-6 sm:px-6 lg:px-8 lg:pb-16">
        <div className="relative overflow-hidden rounded-[28px] border border-[#aaff00]/22 bg-[linear-gradient(105deg,rgba(170,255,0,0.11),rgba(9,18,12,0.92)_38%,rgba(103,232,249,0.07))] p-6 sm:p-8"><div className="absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_85%_40%,rgba(170,255,0,0.14),transparent_50%)]" /><div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#aaff00]">Blueprint principle</p><h2 className="mt-2 max-w-4xl text-4xl font-black uppercase leading-[0.88] sm:text-5xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>A better platform makes the athlete, coach, and operator <span className="text-[#aaff00]">better at the same time.</span></h2><p className="mt-4 max-w-3xl text-sm leading-6 text-white/58">Use the sequence as the build order: earn trust through the brand and content; deliver an undeniable training experience; turn the work into intelligence and network value; then scale revenue and operations with evidence.</p></div><div className="flex flex-wrap gap-2 lg:max-w-xs lg:justify-end">{["Trust", "Reps", "Intelligence", "Network", "Revenue", "Reliability"].map((word) => <span key={word} className="rounded-full border border-[#aaff00]/25 bg-[#aaff00]/[0.07] px-3 py-2 text-[10px] font-black uppercase tracking-[0.08em] text-[#aaff00]">{word}</span>)}</div></div></div>
      </section>
      </div>
    </main>
  );
}
