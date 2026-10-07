import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Clock3,
  Flag,
  Gauge,
  ListChecks,
  LockKeyhole,
  PlayCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  milestonesForWeek,
  milestoneTracking,
  phaseForWeek,
  phaseProgress,
  ROADMAP_MILESTONES,
  ROADMAP_PHASES,
  ROADMAP_STATUS_META,
  ROADMAP_TRACKING_STORAGE_KEY,
  roadmapProgress,
  type RoadmapMilestone,
  type RoadmapPhaseId,
  type RoadmapStatus,
  type RoadmapTracking,
  parseRoadmapTracking,
  updateRoadmapTracking,
} from "@/lib/noRenderingRoadmap";

const PRIORITY_STYLE: Record<RoadmapMilestone["priority"], { color: string; background: string }> = {
  P0: { color: "#aaff00", background: "rgba(170,255,0,0.11)" },
  P1: { color: "#a78bfa", background: "rgba(167,139,250,0.12)" },
  P2: { color: "#22d3ee", background: "rgba(34,211,238,0.11)" },
  P3: { color: "#fb923c", background: "rgba(251,146,60,0.12)" },
  Release: { color: "#f472b6", background: "rgba(244,114,182,0.12)" },
};

const STATUS_OPTIONS: RoadmapStatus[] = ["not_started", "in_progress", "blocked", "complete"];

function StatusDot({ status }: { status: RoadmapStatus }) {
  const color = ROADMAP_STATUS_META[status].color;
  return <span className="h-2.5 w-2.5 rounded-full" style={{ background: color, boxShadow: status === "complete" ? `0 0 12px ${color}` : "none" }} />;
}

function ProgressBar({ value, color }: { value: number; color: string }) {
  return <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]"><motion.div initial={false} animate={{ width: `${Math.min(100, Math.max(0, value))}%` }} transition={{ duration: 0.26, ease: "easeOut" }} className="h-full rounded-full" style={{ background: color, boxShadow: `0 0 14px ${color}7a` }} /></div>;
}

function MilestoneCard({ milestone, tracking, onStatusChange, onNoteChange }: {
  milestone: RoadmapMilestone;
  tracking: RoadmapTracking;
  onStatusChange: (id: string, status: RoadmapStatus) => void;
  onNoteChange: (id: string, note: string) => void;
}) {
  const [, navigate] = useLocation();
  const [expanded, setExpanded] = useState(false);
  const state = milestoneTracking(tracking, milestone.id);
  const status = ROADMAP_STATUS_META[state.status];
  const priority = PRIORITY_STYLE[milestone.priority];

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-white/[0.10] bg-[#09110d]/85 p-4 shadow-[0_14px_36px_rgba(0,0,0,0.18)] transition hover:border-white/[0.20] sm:p-5">
      <div className="absolute inset-x-0 top-0 h-px opacity-80" style={{ background: `linear-gradient(90deg, transparent, ${priority.color}, transparent)` }} />
      <div className="flex items-start gap-3">
        <button onClick={() => onStatusChange(milestone.id, state.status === "complete" ? "not_started" : "complete")} aria-label={`${state.status === "complete" ? "Reopen" : "Complete"} ${milestone.title}`} className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#aaff00]/65" style={{ borderColor: `${status.color}70`, background: status.background, color: status.color }}>
          {state.status === "complete" ? <Check size={16} strokeWidth={3} /> : <CircleDot size={15} />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><span className="rounded-full px-2 py-1 text-[8px] font-black uppercase tracking-[0.12em]" style={{ color: priority.color, background: priority.background }}>{milestone.priority}</span>{milestone.week && <span className="text-[9px] font-black uppercase tracking-[0.12em] text-white/38">Week {milestone.week}</span>}{milestone.releaseGate && <span className="inline-flex items-center gap-1 rounded-full border border-pink-300/30 bg-pink-300/[0.08] px-2 py-1 text-[8px] font-black uppercase tracking-[0.1em] text-pink-200"><LockKeyhole size={10} /> Store gate</span>}</div>
          <h3 className="mt-2 text-xl font-black uppercase leading-[0.9] text-white sm:text-2xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{milestone.title}</h3>
          <p className="mt-2 text-xs leading-5 text-white/55">{milestone.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em]" style={{ borderColor: `${status.color}45`, color: status.color, background: status.background }}><StatusDot status={state.status} />{status.label}</span><span className="inline-flex items-center gap-1 text-[10px] text-white/42"><UserRound size={12} />{milestone.owner}</span></div>
        </div>
        <button onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.10] text-white/45 transition hover:border-white/[0.28] hover:text-white" aria-label={`Toggle details for ${milestone.title}`}><ChevronRight size={16} style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 160ms ease-out" }} /></button>
      </div>

      {expanded && <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="mt-4 border-t border-white/[0.09] pt-4">
        <div className="rounded-xl border border-white/[0.09] bg-black/20 p-3"><p className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Acceptance criteria</p><p className="mt-1.5 text-xs leading-5 text-white/72">{milestone.acceptance}</p></div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{STATUS_OPTIONS.map((option) => { const optionMeta = ROADMAP_STATUS_META[option]; const active = option === state.status; return <button key={option} onClick={() => onStatusChange(milestone.id, option)} className="rounded-lg border px-2 py-2 text-[9px] font-black uppercase tracking-[0.08em] transition focus:outline-none focus:ring-2 focus:ring-[#aaff00]/65" style={{ borderColor: active ? `${optionMeta.color}80` : "rgba(255,255,255,0.09)", background: active ? optionMeta.background : "rgba(255,255,255,0.025)", color: active ? optionMeta.color : "rgba(255,255,255,0.42)" }}>{optionMeta.label}</button>; })}</div>
        <label className="mt-3 block"><span className="text-[9px] font-black uppercase tracking-[0.13em] text-white/42">Working note</span><textarea value={state.note} onChange={(event) => onNoteChange(milestone.id, event.target.value)} placeholder="Add a decision, blocker, owner update, or validation result…" className="mt-1.5 min-h-20 w-full resize-y rounded-xl border border-white/[0.10] bg-black/20 p-3 text-xs leading-5 text-white/78 outline-none transition placeholder:text-white/28 focus:border-[#aaff00]/50 focus:ring-2 focus:ring-[#aaff00]/15" /></label>
        {milestone.linkedPath && <button onClick={() => navigate(milestone.linkedPath!)} className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.1em] transition hover:brightness-125" style={{ color: priority.color }}>Open related surface <ArrowRight size={13} /></button>}
      </motion.div>}
    </article>
  );
}

export default function NoRenderingRoadmap() {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [phaseFilter, setPhaseFilter] = useState<RoadmapPhaseId | "all">("all");
  const [tracking, setTracking] = useState<RoadmapTracking>({});
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setTracking(parseRoadmapTracking(window.localStorage.getItem(ROADMAP_TRACKING_STORAGE_KEY)));
  }, []);

  const persist = useCallback((next: RoadmapTracking) => {
    setTracking(next);
    try {
      window.localStorage.setItem(ROADMAP_TRACKING_STORAGE_KEY, JSON.stringify(next));
    } catch {
      toast.error("Roadmap updates could not be saved in this browser.");
    }
  }, []);

  const setMilestoneStatus = useCallback((id: string, status: RoadmapStatus) => {
    const next = updateRoadmapTracking(tracking, id, { status }, Date.now());
    persist(next);
    if (status === "complete") toast.success("Milestone marked complete");
  }, [persist, tracking]);

  const setMilestoneNote = useCallback((id: string, note: string) => {
    persist(updateRoadmapTracking(tracking, id, { note: note.slice(0, 800) }, Date.now()));
  }, [persist, tracking]);

  const overall = useMemo(() => roadmapProgress(ROADMAP_MILESTONES, tracking), [tracking]);
  const currentPhase = phaseForWeek(selectedWeek);
  const selectedWeekMilestones = useMemo(() => milestonesForWeek(selectedWeek), [selectedWeek]);
  const filteredMilestones = useMemo(() => {
    const source = phaseFilter === "all" ? ROADMAP_MILESTONES : ROADMAP_MILESTONES.filter((milestone) => milestone.phaseId === phaseFilter);
    return [...source].sort((first, second) => (first.week ?? 99) - (second.week ?? 99));
  }, [phaseFilter]);
  const releaseMilestones = ROADMAP_MILESTONES.filter((milestone) => milestone.releaseGate);
  const releaseProgress = roadmapProgress(releaseMilestones, tracking);

  const completeWeek = () => {
    if (!selectedWeekMilestones.length) return;
    const next = selectedWeekMilestones.reduce((accumulator, milestone) => updateRoadmapTracking(accumulator, milestone.id, { status: "complete" }, Date.now()), tracking);
    persist(next);
    toast.success(`Week ${selectedWeek} marked complete`);
  };

  const resetTracking = () => {
    if (!window.confirm("Reset all roadmap tracking stored in this browser? This does not change product data.")) return;
    try { window.localStorage.removeItem(ROADMAP_TRACKING_STORAGE_KEY); } catch { /* browser storage may be unavailable */ }
    setTracking({});
    toast.message("Roadmap tracking reset");
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050907] text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_4%,rgba(170,255,0,0.11),transparent_22%),radial-gradient(circle_at_88%_11%,rgba(56,189,248,0.10),transparent_20%),radial-gradient(circle_at_52%_90%,rgba(167,139,250,0.11),transparent_28%)]" /><div className="architecture-grid absolute inset-0 opacity-55" /><div className="absolute -left-20 top-[38%] h-72 w-72 rounded-full bg-[#aaff00]/[0.05] blur-[100px]" /><div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-violet-400/[0.06] blur-[110px]" /></div>

      <header className="sticky top-0 z-40 border-b border-white/[0.09] bg-[#050907]/85 backdrop-blur-xl"><div className="mx-auto flex max-w-[1520px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"><Link href="/simulator" className="flex h-10 items-center gap-1.5 rounded-xl px-2 text-sm text-white/50 transition hover:bg-white/[0.05] hover:text-white"><ArrowLeft size={16} /><span className="hidden sm:inline">Simulator</span></Link><div className="h-6 w-px bg-white/[0.10]" /><div className="min-w-0 flex flex-1 items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#aaff00]/40 bg-[#aaff00]/10 text-[#aaff00]"><ListChecks size={16} /></span><div className="min-w-0"><p className="truncate text-sm font-black uppercase tracking-[0.12em]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>12-week execution roadmap</p><p className="hidden text-[10px] font-bold uppercase tracking-[0.13em] text-white/35 sm:block">No-rendering delivery plan · local milestone tracking</p></div></div><Link href="/platform-blueprint" className="flex h-10 items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-300/[0.06] px-3 text-[10px] font-black uppercase tracking-[0.08em] text-violet-100 transition hover:border-violet-300/55 hover:bg-violet-300/[0.12]"><Target size={13} /><span className="hidden md:inline">Blueprint</span></Link><button onClick={resetTracking} className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.025] px-3 text-[10px] font-black uppercase tracking-[0.08em] text-white/55 transition hover:border-white/[0.28] hover:text-white"><RefreshCw size={13} /><span className="hidden md:inline">Reset tracker</span></button></div></header>

      <section className="mx-auto max-w-[1520px] px-4 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-8"><div className="grid gap-7 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)] xl:items-end"><div><div className="inline-flex items-center gap-2 rounded-full border border-[#aaff00]/25 bg-[#aaff00]/[0.07] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-[#aaff00]"><Sparkles size={13} /> Product operating system</div><h1 className="mt-5 max-w-5xl text-5xl font-black uppercase leading-[0.83] tracking-[-0.045em] sm:text-7xl xl:text-8xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Activate. <span className="text-[#aaff00]">Assess.</span> <span className="text-cyan-200">Return.</span></h1><p className="mt-6 max-w-3xl text-base leading-7 text-white/60 sm:text-lg">A 12-week build sequence that improves athlete adoption, performance intelligence, coach workflows, and commercial readiness—without any new video rendering.</p></div><div className="rounded-3xl border border-white/[0.10] bg-[#0b120e]/80 p-5 shadow-2xl shadow-black/25"><div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/42">Delivery scorecard</p><p className="mt-1 text-3xl font-black text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{overall.percent}% <span className="text-sm text-white/42">complete</span></p></div><span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#aaff00]/30 bg-[#aaff00]/[0.08] text-[#aaff00]"><Gauge size={20} /></span></div><div className="mt-4"><ProgressBar value={overall.percent} color="#aaff00" /></div><div className="mt-4 grid grid-cols-3 gap-2 text-center"><div><p className="text-xl font-black text-[#aaff00]">{overall.complete}</p><p className="text-[8px] font-black uppercase tracking-[0.1em] text-white/40">Done</p></div><div className="border-x border-white/[0.09]"><p className="text-xl font-black text-cyan-200">{overall.inProgress}</p><p className="text-[8px] font-black uppercase tracking-[0.1em] text-white/40">Active</p></div><div><p className="text-xl font-black text-rose-300">{overall.blocked}</p><p className="text-[8px] font-black uppercase tracking-[0.1em] text-white/40">Blocked</p></div></div></div></div></section>

      <section className="mx-auto max-w-[1520px] px-4 pb-6 sm:px-6 lg:px-8"><div className="relative overflow-hidden rounded-[28px] border border-[#aaff00]/20 bg-[linear-gradient(110deg,rgba(170,255,0,0.10),rgba(9,18,13,0.93)_45%,rgba(56,189,248,0.07))] p-5 sm:p-7"><div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#aaff00]/10 blur-3xl" /><div className="relative"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.15em] text-[#aaff00]">Week-by-week runway</p><h2 className="mt-2 text-4xl font-black uppercase leading-none sm:text-5xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Choose the next rep.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/58">Week {selectedWeek} is inside <span className="font-bold" style={{ color: currentPhase.accent }}>{currentPhase.label}</span>. Update milestones directly; progress is stored only in this browser.</p></div><button onClick={completeWeek} disabled={!selectedWeekMilestones.length} className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-[10px] font-black uppercase tracking-[0.09em] transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40" style={{ borderColor: `${currentPhase.accent}70`, background: `${currentPhase.accent}16`, color: currentPhase.accent }}><CheckCircle2 size={15} /> Complete week {selectedWeek}</button></div><div className="mt-7 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-12">{Array.from({ length: 12 }, (_, index) => index + 1).map((week) => { const phase = phaseForWeek(week); const items = milestonesForWeek(week); const progress = roadmapProgress(items, tracking); const active = week === selectedWeek; return <button key={week} onClick={() => setSelectedWeek(week)} aria-pressed={active} className="relative overflow-hidden rounded-xl border p-3 text-left transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#aaff00]/65" style={{ borderColor: active ? phase.accent : "rgba(255,255,255,0.10)", background: active ? `${phase.accent}16` : "rgba(5,10,7,0.36)", boxShadow: active ? `0 12px 28px ${phase.accent}17, inset 0 0 0 1px ${phase.accent}28` : "none" }}><span className="text-[9px] font-black uppercase tracking-[0.11em]" style={{ color: active ? phase.accent : "rgba(255,255,255,0.36)" }}>Week</span><p className="mt-0.5 text-3xl font-black leading-none text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{week}</p><div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.10]"><div className="h-full rounded-full" style={{ width: `${progress.percent}%`, background: phase.accent }} /></div><span className="mt-1.5 block text-[8px] font-bold uppercase tracking-[0.07em] text-white/42">{progress.complete}/{progress.total || 0} done</span></button>; })}</div></div></div></section>

      <section className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8"><div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.55fr)]"><div className="rounded-[28px] border border-white/[0.10] bg-[#08100c]/80 p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.15em]" style={{ color: currentPhase.accent }}>Week {selectedWeek} focus</p><h2 className="mt-2 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{currentPhase.label}</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/58">{currentPhase.outcome}</p></div><span className="rounded-xl border px-3 py-2 text-[10px] font-black uppercase tracking-[0.1em]" style={{ borderColor: `${currentPhase.accent}45`, color: currentPhase.accent, background: `${currentPhase.accent}0e` }}>{currentPhase.owner}</span></div><div className="mt-6 grid gap-3">{selectedWeekMilestones.length ? selectedWeekMilestones.map((milestone, index) => <motion.div key={milestone.id} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduceMotion ? 0 : index * 0.05 }}><MilestoneCard milestone={milestone} tracking={tracking} onStatusChange={setMilestoneStatus} onNoteChange={setMilestoneNote} /></motion.div>) : <div className="rounded-2xl border border-dashed border-white/[0.15] p-6 text-sm text-white/48">No weekly milestones are assigned here.</div>}</div></div><aside className="relative overflow-hidden rounded-[28px] border border-cyan-300/[0.18] bg-[linear-gradient(160deg,rgba(34,211,238,0.08),rgba(8,15,12,0.94)_55%,rgba(8,15,12,0.98))] p-5 sm:p-7"><div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-300/[0.10] blur-3xl" /><div className="relative"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.15em] text-cyan-200">Quality gates</p><h2 className="mt-2 text-3xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Ship with evidence.</h2></div><ShieldCheck className="text-cyan-200" size={22} /></div><div className="mt-6 grid gap-3">{["No new media generation or rendering ticket enters the sprint board.", "TypeScript, relevant tests, and mobile/desktop visual checks pass before release.", "New public content has sources, metadata, a primary heading, and crawlability review.", "New team capabilities include role and permission tests before release."].map((gate, index) => <div key={gate} className="flex items-start gap-3 rounded-2xl border border-white/[0.10] bg-black/20 p-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-cyan-300/25 bg-cyan-300/[0.08] text-[10px] font-black text-cyan-100">0{index + 1}</span><p className="pt-0.5 text-xs leading-5 text-white/66">{gate}</p></div>)}</div><div className="mt-6 rounded-2xl border border-[#aaff00]/20 bg-[#aaff00]/[0.045] p-4"><div className="flex items-start gap-3"><Target size={16} className="mt-0.5 shrink-0 text-[#aaff00]" /><div><p className="text-[9px] font-black uppercase tracking-[0.13em] text-[#aaff00]">Definition of success</p><p className="mt-1.5 text-xs leading-5 text-white/72">A new athlete can arrive from search, understand the platform, enter the simulator, save a session, complete an assessment, and know exactly what to do next.</p></div></div></div></div></aside></div></section>

      <section className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8"><div className="rounded-[28px] border border-pink-300/[0.22] bg-[linear-gradient(120deg,rgba(244,114,182,0.10),rgba(12,10,15,0.93)_48%,rgba(167,139,250,0.08))] p-5 sm:p-7"><div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"><div><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-pink-300/35 bg-pink-300/[0.10] text-pink-100"><Flag size={20} /></span><div><p className="text-[10px] font-black uppercase tracking-[0.15em] text-pink-200">Market release lane</p><h2 className="mt-1 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>App Store readiness is a separate release gate.</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-white/62">The current product is a web/PWA build. This lane tracks the iOS packaging, subscription, privacy, deletion, and App Review work required before a public Apple submission. Marking an item complete records your local plan; it does not certify App Store approval.</p></div></div><div className="mt-6 grid gap-3">{releaseMilestones.map((milestone, index) => <motion.div key={milestone.id} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduceMotion ? 0 : index * 0.04 }}><MilestoneCard milestone={milestone} tracking={tracking} onStatusChange={setMilestoneStatus} onNoteChange={setMilestoneNote} /></motion.div>)}</div></div><aside className="rounded-3xl border border-white/[0.10] bg-black/20 p-5"><p className="text-[9px] font-black uppercase tracking-[0.14em] text-pink-200">Submission progress</p><p className="mt-2 text-5xl font-black text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{releaseProgress.complete}<span className="text-2xl text-white/38">/{releaseProgress.total}</span></p><p className="mt-1 text-xs text-white/50">release gates complete</p><div className="mt-5"><ProgressBar value={releaseProgress.percent} color="#f472b6" /></div><div className="mt-5 rounded-2xl border border-rose-300/[0.20] bg-rose-300/[0.06] p-4"><div className="flex items-start gap-2"><TriangleAlert size={16} className="mt-0.5 shrink-0 text-rose-200" /><div><p className="text-[10px] font-black uppercase tracking-[0.1em] text-rose-100">Current decision</p><p className="mt-1 text-xs leading-5 text-rose-100/75">Do not submit to the App Store until all gates are verified in TestFlight and the App Review package is complete.</p></div></div></div><Link href="/pricing" className="mt-4 inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-pink-200 transition hover:text-white">Review current subscription surface <ArrowRight size={13} /></Link></aside></div></div></section>

      <section className="mx-auto max-w-[1520px] px-4 pb-12 pt-4 sm:px-6 lg:px-8"><div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.09] pt-7"><div><p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/38">Roadmap library</p><p className="mt-1 text-sm text-white/56">Filter all milestones by the operating phase responsible for delivery.</p></div><div className="flex flex-wrap gap-2"><button onClick={() => setPhaseFilter("all")} className="rounded-full border px-3 py-2 text-[9px] font-black uppercase tracking-[0.1em] transition" style={{ borderColor: phaseFilter === "all" ? "#aaff00" : "rgba(255,255,255,0.12)", background: phaseFilter === "all" ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.025)", color: phaseFilter === "all" ? "#aaff00" : "rgba(255,255,255,0.48)" }}>All</button>{ROADMAP_PHASES.map((phase) => <button key={phase.id} onClick={() => setPhaseFilter(phase.id)} className="rounded-full border px-3 py-2 text-[9px] font-black uppercase tracking-[0.1em] transition" style={{ borderColor: phaseFilter === phase.id ? phase.accent : "rgba(255,255,255,0.12)", background: phaseFilter === phase.id ? `${phase.accent}16` : "rgba(255,255,255,0.025)", color: phaseFilter === phase.id ? phase.accent : "rgba(255,255,255,0.48)" }}>{phase.id === "market_readiness" ? "Store gate" : phase.weeks}</button>)}</div></div><div className="mt-6 grid gap-3 lg:grid-cols-2">{filteredMilestones.map((milestone) => <MilestoneCard key={milestone.id} milestone={milestone} tracking={tracking} onStatusChange={setMilestoneStatus} onNoteChange={setMilestoneNote} />)}</div><p className="mt-6 flex items-center gap-2 text-[10px] leading-5 text-white/35"><Clock3 size={13} /> Tracking notes are stored only in this browser. Use your delivery system of record for shared assignments, approvals, and release sign-off.</p></section>
    </main>
  );
}
