import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Compass,
  CreditCard,
  Database,
  FolderKanban,
  GraduationCap,
  HeartPulse,
  Layers3,
  Megaphone,
  Network,
  Radar,
  RefreshCw,
  ServerCog,
  ShieldCheck,
  Sparkles,
  Target,
  UserRound,
  UsersRound,
  WalletCards,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  connectedNodeIds,
  getOperationsNode,
  nodesForView,
  OPERATIONS_NODES,
  OPERATIONS_VIEWS,
  type OperationsLayer,
  type OperationsNode,
  type OperationsView,
} from "@/lib/operationsArchitecture";
import OperationsArchitectureExportControls from "@/components/OperationsArchitectureExportControls";
import ArchitectureSnapshotLibrary from "@/components/ArchitectureSnapshotLibrary";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import type { ExportAudience, ArchitectureReportContext } from "@shared/architectureExports";

const NODE_ICONS: Record<string, LucideIcon> = {
  "demand-engine": Megaphone,
  "activation-concierge": Compass,
  "athlete-success": HeartPulse,
  "coach-team": UsersRound,
  "content-education": GraduationCap,
  "revenue-access": CreditCard,
  "performance-intelligence": BrainCircuit,
  "operations-command": Radar,
  "identity-access": ShieldCheck,
  "data-analytics": Database,
  "commerce-trust": WalletCards,
  "media-knowledge": FolderKanban,
  "security-reliability": ServerCog,
};

const LAYER_CONFIG: Record<OperationsLayer, { label: string; detail: string; color: string }> = {
  experience: { label: "01 · Experience intake", detail: "How qualified attention becomes an activated athlete or coach", color: "#aaff00" },
  operations: { label: "02 · Core operating pods", detail: "The teams and systems that deliver value every day", color: "#22d3ee" },
  control: { label: "03 · Decision and control plane", detail: "Evidence becomes product, coaching, and release decisions", color: "#a78bfa" },
  foundation: { label: "04 · Shared foundation", detail: "Trusted services beneath every customer and operator moment", color: "#fb923c" },
};

const CADENCE = [
  { time: "Always on", title: "Observe", detail: "Activation, performance, payment, support, and reliability signals stream to the command surface.", icon: Activity, color: "#aaff00" },
  { time: "Daily", title: "Triage", detail: "Operators inspect risk, customer friction, support themes, and delivery health.", icon: Radar, color: "#38bdf8" },
  { time: "Weekly", title: "Decide", detail: "Growth, athlete success, coach experience, and engineering rank the next best operating moves.", icon: Target, color: "#a78bfa" },
  { time: "Release", title: "Verify", detail: "Tests, access boundaries, payment behavior, and mobile paths pass before a feature ships.", icon: ShieldCheck, color: "#fb923c" },
];

function OperationsNodeCard({ node, selectedId, connectedIds, inView, onSelect, reduceMotion }: {
  node: OperationsNode;
  selectedId: string;
  connectedIds: Set<string>;
  inView: boolean;
  onSelect: (id: string) => void;
  reduceMotion: boolean | null;
}) {
  const Icon = NODE_ICONS[node.id] ?? Layers3;
  const active = node.id === selectedId;
  const related = connectedIds.has(node.id);
  const dimmed = !active && (!inView || (connectedIds.size > 0 && !related));

  return (
    <motion.button
      onClick={() => onSelect(node.id)}
      onMouseEnter={(event) => event.currentTarget.focus({ preventScroll: true })}
      aria-pressed={active}
      whileHover={reduceMotion ? undefined : { y: -8, rotateX: 5, rotateY: -2, scale: 1.018 }}
      whileTap={{ scale: 0.98 }}
      animate={reduceMotion ? undefined : { z: active ? 46 : related ? 14 : 0, y: active ? -5 : 0, opacity: dimmed ? 0.42 : 1 }}
      transition={{ type: "spring", stiffness: 250, damping: 22 }}
      className="group relative min-h-[150px] overflow-hidden rounded-2xl border p-4 text-left outline-none transition focus:ring-2 focus:ring-white/80 sm:min-h-[164px]"
      style={{
        transformStyle: "preserve-3d",
        borderColor: active ? node.color : related ? `${node.color}90` : "rgba(255,255,255,0.11)",
        background: active ? `linear-gradient(148deg, ${node.accent}, rgba(5,10,8,0.96) 72%)` : "linear-gradient(145deg, rgba(255,255,255,0.055), rgba(5,10,8,0.92) 72%)",
        boxShadow: active ? `0 22px 46px ${node.color}28, inset 0 1px 0 ${node.color}72, 0 0 0 1px ${node.color}36` : related ? `0 14px 34px ${node.color}16, inset 0 1px 0 ${node.color}28` : "inset 0 1px 0 rgba(255,255,255,0.04)",
      }}
    >
      <div className="absolute -right-9 -top-10 h-28 w-28 rounded-full blur-3xl transition-opacity" style={{ background: node.color, opacity: active ? 0.26 : related ? 0.13 : 0.04 }} />
      <div className="pointer-events-none absolute inset-0 rounded-2xl" style={{ border: active ? `1px solid ${node.color}` : "1px solid transparent", boxShadow: active ? `inset 0 0 38px ${node.color}15` : "none" }} />
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl border" style={{ borderColor: `${node.color}70`, background: `${node.color}18`, color: node.color }}><Icon size={17} /></span><span className="rounded-full border border-white/[0.10] px-2 py-1 text-[8px] font-black uppercase tracking-[0.1em] text-white/42">{node.lane}</span></div>
        <div className="mt-auto pt-5"><p className="text-[9px] font-black uppercase tracking-[0.12em]" style={{ color: active ? node.color : "rgba(255,255,255,0.38)" }}>{node.operator}</p><h3 className="mt-1.5 text-xl font-black uppercase leading-[0.88] text-white sm:text-2xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{node.shortTitle}</h3><p className="mt-2 hidden text-[10px] leading-4 text-white/48 xl:block">{node.description}</p></div>
      </div>
    </motion.button>
  );
}

function LayerBand({ layer, nodes, selectedId, connectedIds, visibleIds, view, onSelect, reduceMotion }: {
  layer: OperationsLayer;
  nodes: OperationsNode[];
  selectedId: string;
  connectedIds: Set<string>;
  visibleIds: Set<string>;
  view: OperationsView;
  onSelect: (id: string) => void;
  reduceMotion: boolean | null;
}) {
  const config = LAYER_CONFIG[layer];
  const layout = layer === "experience" ? "grid-cols-1 sm:grid-cols-2" : layer === "operations" ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4" : layer === "control" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5";

  return (
    <section className="relative">
      <div className="mb-3 flex items-center gap-3"><div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${config.color}75, transparent)` }} /><div className="shrink-0 text-center"><p className="text-[9px] font-black uppercase tracking-[0.16em]" style={{ color: config.color }}>{config.label}</p><p className="mt-1 hidden text-[10px] text-white/38 md:block">{config.detail}</p></div><div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${config.color}75, transparent)` }} /></div>
      <div className={`grid gap-3 ${layout}`}>{nodes.map((node) => <OperationsNodeCard key={node.id} node={node} selectedId={selectedId} connectedIds={connectedIds} inView={view === "flow" || visibleIds.has(node.id)} onSelect={onSelect} reduceMotion={reduceMotion} />)}</div>
    </section>
  );
}

export default function OperationsArchitecture() {
  const [selectedId, setSelectedId] = useState("operations-command");
  const [view, setView] = useState<OperationsView>("flow");
  const [audience, setAudience] = useState<ExportAudience>("operations");
  const search = useSearch();
  const request = useMemo(() => {
    const params = new URLSearchParams(search);
    return { share: params.get("share"), snapshot: params.get("snapshot") };
  }, [search]);
  const { user, loading: authLoading } = useAuth();
  const isSnapshot = Boolean(request.share || request.snapshot);
  const live = trpc.platformBlueprint.dashboard.useQuery(undefined, { enabled: !isSnapshot, retry: false });
  const shared = trpc.architectureSnapshots.getShared.useQuery({ token: request.share ?? "" }, { enabled: Boolean(request.share), retry: false, refetchOnWindowFocus: false });
  const saved = trpc.architectureSnapshots.getPrivate.useQuery({ id: request.snapshot ?? "" }, { enabled: Boolean(!request.share && request.snapshot && user?.role === "admin"), retry: false, refetchOnWindowFocus: false });
  const snapshot = request.share ? shared.data : saved.data;
  useEffect(() => {
    if (snapshot) { setView(snapshot.payload.view); setSelectedId(snapshot.payload.selectedNodeId); setAudience(snapshot.payload.audience); }
  }, [snapshot]);
  useEffect(() => {
    if (!isSnapshot) return;
    const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex, nofollow";
    const referrer = document.createElement("meta"); referrer.name = "referrer"; referrer.content = "no-referrer";
    document.head.append(robots, referrer);
    return () => { robots.remove(); referrer.remove(); };
  }, [isSnapshot]);
  const reduceMotion = useReducedMotion();
  const [, navigate] = useLocation();
  const exportRef = useRef<HTMLElement>(null);
  const selected = getOperationsNode(selectedId);
  const connectedIds = useMemo(() => connectedNodeIds(selectedId), [selectedId]);
  const visibleIds = useMemo(() => new Set(nodesForView(view).map((node) => node.id)), [view]);
  const activeView = OPERATIONS_VIEWS.find((option) => option.id === view) ?? OPERATIONS_VIEWS[0];

  const nodesByLayer = (layer: OperationsLayer) => OPERATIONS_NODES.filter((node) => node.layer === layer);
  const selectView = (nextView: OperationsView) => {
    setView(nextView);
    const first = nodesForView(nextView)[0];
    if (first) setSelectedId(first.id);
  };

  const reportContext: ArchitectureReportContext = {
    audience, view, selectedNodeId: selectedId, selectedNodeTitle: selected.title,
    title: snapshot?.name ?? "Operations architecture review",
    stages: snapshot?.payload.stages ?? live.data?.stages ?? [],
    dataMode: snapshot?.payload.dataMode ?? live.data?.dataMode ?? "planning",
    capturedAt: snapshot?.createdAt ?? Date.now(),
    scorecardUpdatedAt: snapshot?.payload.scorecardUpdatedAt ?? (live.data?.updatedAt ? new Date(live.data.updatedAt).getTime() : null),
  };
  if (isSnapshot && !snapshot) {
    const denied = !request.share && !authLoading && user?.role !== "admin";
    const failed = Boolean(shared.error || saved.error || denied);
    return <main className="min-h-screen bg-[#050907] px-6 py-20 text-white"><div className="mx-auto max-w-xl rounded-3xl border border-cyan-300/20 bg-[#0b120e] p-8"><p className="text-xs uppercase tracking-widest text-cyan-200">Cone Drill Builder</p><h1 className="mt-4 text-3xl font-bold">{failed ? "Snapshot unavailable" : "Loading saved architecture…"}</h1><p role="status" className="mt-4 text-white/60">{denied ? "Administrator access is required for private snapshots." : failed ? "This link may have expired, been revoked, or no longer exist." : "Retrieving the frozen scorecard and saved view."}</p>{denied && !user && <button onClick={() => { window.location.href = getLoginUrl(window.location.pathname + window.location.search); }} className="mt-6 rounded-xl bg-cyan-200 px-4 py-3 font-bold text-black">Sign in</button>}<Link href="/operations-architecture" className="mt-6 block text-cyan-200 underline">Return to live architecture</Link></div></main>;
  }
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050907] text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"><div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_8%,rgba(170,255,0,0.13),transparent_22%),radial-gradient(circle_at_88%_14%,rgba(34,211,238,0.10),transparent_20%),radial-gradient(circle_at_52%_94%,rgba(167,139,250,0.10),transparent_30%)]" /><div className="architecture-grid absolute inset-0 opacity-55" /><div className="absolute left-[6%] top-[27%] h-80 w-80 rounded-full bg-[#aaff00]/[0.045] blur-[110px]" /><div className="absolute bottom-[-18%] right-[5%] h-96 w-96 rounded-full bg-violet-400/[0.06] blur-[120px]" /></div>

      <header className="sticky top-0 z-40 border-b border-white/[0.09] bg-[#050907]/85 backdrop-blur-xl"><div className="mx-auto flex max-w-[1520px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"><Link href="/simulator" className="flex h-10 items-center gap-1.5 rounded-xl px-2 text-sm text-white/50 transition hover:bg-white/[0.05] hover:text-white"><ArrowLeft size={16} /><span className="hidden sm:inline">Simulator</span></Link><div className="h-6 w-px bg-white/[0.10]" /><div className="min-w-0 flex flex-1 items-center gap-2"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-300/40 bg-cyan-300/[0.10] text-cyan-100"><Workflow size={16} /></span><div className="min-w-0"><p className="truncate text-sm font-black uppercase tracking-[0.12em]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Operations architecture</p><p className="hidden text-[10px] font-bold uppercase tracking-[0.13em] text-white/35 sm:block">Cone Drill Builder · 3D command structure</p></div></div><Link href="/platform-blueprint" className="flex h-10 items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-300/[0.06] px-3 text-[10px] font-black uppercase tracking-[0.08em] text-violet-100 transition hover:border-violet-300/55 hover:bg-violet-300/[0.12]"><Network size={13} /><span className="hidden md:inline">Platform</span></Link><Link href="/roadmap" className="flex h-10 items-center gap-2 rounded-xl border border-[#aaff00]/25 bg-[#aaff00]/[0.06] px-3 text-[10px] font-black uppercase tracking-[0.08em] text-[#aaff00] transition hover:border-[#aaff00]/55 hover:bg-[#aaff00]/[0.12]"><Target size={13} /><span className="hidden md:inline">Roadmap</span></Link></div></header>

      <section className="mx-auto max-w-[1520px] px-4 pb-8 pt-10 sm:px-6 sm:pt-14 lg:px-8"><div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(350px,0.55fr)] xl:items-end"><div><div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/[0.07] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-cyan-100"><Sparkles size={13} /> Cinematic 3D operations command</div><h1 className="mt-5 max-w-5xl text-5xl font-black uppercase leading-[0.83] tracking-[-0.045em] sm:text-7xl xl:text-8xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Run the rep. <span className="text-cyan-200">Run the system.</span></h1><p className="mt-6 max-w-3xl text-base leading-7 text-white/60 sm:text-lg">A cinematic operations structure for Cone Drill Builder: where demand, athlete success, coaching, revenue, intelligence, and platform reliability connect into one accountable operating model.</p></div><div className="rounded-3xl border border-white/[0.10] bg-[#0b120e]/80 p-5 shadow-2xl shadow-black/25"><div className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-black uppercase tracking-[0.14em] text-white/42">Current camera focus</p><p className="mt-1 text-3xl font-black text-white" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{selected.shortTitle}</p><p className="mt-2 text-xs leading-5 text-white/48">{selected.operator}</p></div><span className="flex h-11 w-11 items-center justify-center rounded-2xl border" style={{ borderColor: `${selected.color}55`, background: selected.accent, color: selected.color }}><CircleDot size={20} /></span></div><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.08]"><motion.div animate={{ width: `${Math.max(24, ((OPERATIONS_NODES.findIndex((node) => node.id === selectedId) + 1) / OPERATIONS_NODES.length) * 100)}%` }} transition={{ duration: 0.28 }} className="h-full rounded-full" style={{ background: selected.color, boxShadow: `0 0 14px ${selected.color}` }} /></div></div></div></section>

      <div className="mx-auto max-w-[1520px] px-4 pb-6 sm:px-6 lg:px-8">
        {snapshot && <div className="mb-5 rounded-2xl border border-violet-200/25 bg-violet-200/5 p-4"><p className="font-bold text-violet-200">Saved snapshot: {snapshot.name}</p><p className="mt-1 text-xs text-white/60">Saved {new Date(snapshot.createdAt).toLocaleString()} · frozen KPI inputs · read-only snapshot. Exploring this map does not overwrite the saved view.</p><a href="/operations-architecture" className="mt-2 inline-block text-xs text-cyan-200 underline">Return to live scorecard</a></div>}
        <OperationsArchitectureExportControls targetRef={exportRef} context={reportContext} onAudienceChange={setAudience} loading={!isSnapshot && live.isLoading} error={!isSnapshot && Boolean(live.error)} />
      </div>
      <section ref={exportRef} className="mx-auto max-w-[1520px] px-4 pb-6 sm:px-6 lg:px-8"><div className="rounded-[28px] border border-white/[0.11] bg-[#08100c]/85 p-4 shadow-[0_38px_90px_rgba(0,0,0,0.42)] backdrop-blur-sm sm:p-6 lg:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-200">Interactive 3D system map</p><p className="mt-1 text-sm text-white/44">Select a node to bring its connected operating paths forward. Use a lens to focus the camera.</p></div><div className="grid w-full grid-cols-2 gap-2 rounded-2xl border border-white/[0.09] bg-black/20 p-2 sm:w-auto sm:grid-cols-4">{OPERATIONS_VIEWS.map((option) => <button key={option.id} onClick={() => selectView(option.id)} aria-pressed={view === option.id} className="rounded-xl px-3 py-2.5 text-[9px] font-black uppercase tracking-[0.08em] transition focus:outline-none focus:ring-2 focus:ring-white/60" style={{ background: view === option.id ? `${option.color}18` : "transparent", color: view === option.id ? option.color : "rgba(255,255,255,0.42)", border: `1px solid ${view === option.id ? `${option.color}52` : "transparent"}` }}>{option.label}</button>)}</div></div><div className="mt-3 rounded-xl border border-white/[0.09] bg-white/[0.025] px-3 py-2 text-xs text-white/54"><span className="font-black uppercase tracking-[0.1em]" style={{ color: activeView.color }}>{activeView.label}:</span> {activeView.detail}</div>

        <div className="relative mt-6" style={{ perspective: "1500px" }}><div className="pointer-events-none absolute left-1/2 top-[7%] hidden h-[78%] w-px -translate-x-1/2 bg-gradient-to-b from-cyan-200/0 via-cyan-200/25 to-[#aaff00]/0 xl:block" /><motion.div animate={reduceMotion ? undefined : { rotateX: -1.6, y: -3, scale: 1.007 }} transition={{ type: "spring", stiffness: 150, damping: 23 }} className="relative grid gap-6" style={{ transformStyle: "preserve-3d" }}><LayerBand layer="experience" nodes={nodesByLayer("experience")} selectedId={selectedId} connectedIds={connectedIds} visibleIds={visibleIds} view={view} onSelect={setSelectedId} reduceMotion={reduceMotion} /><div className="flex justify-center"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-300/25 bg-cyan-300/[0.08] text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.14)]"><ArrowDown size={16} /></span></div><LayerBand layer="operations" nodes={nodesByLayer("operations")} selectedId={selectedId} connectedIds={connectedIds} visibleIds={visibleIds} view={view} onSelect={setSelectedId} reduceMotion={reduceMotion} /><div className="flex justify-center"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-violet-300/25 bg-violet-300/[0.08] text-violet-100 shadow-[0_0_18px_rgba(167,139,250,0.14)]"><ArrowDown size={16} /></span></div><LayerBand layer="control" nodes={nodesByLayer("control")} selectedId={selectedId} connectedIds={connectedIds} visibleIds={visibleIds} view={view} onSelect={setSelectedId} reduceMotion={reduceMotion} /><div className="flex justify-center"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-orange-300/25 bg-orange-300/[0.08] text-orange-100 shadow-[0_0_18px_rgba(251,146,60,0.14)]"><ArrowDown size={16} /></span></div><LayerBand layer="foundation" nodes={nodesByLayer("foundation")} selectedId={selectedId} connectedIds={connectedIds} visibleIds={visibleIds} view={view} onSelect={setSelectedId} reduceMotion={reduceMotion} /></motion.div></div></div></section>

      <section className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8"><div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(370px,0.85fr)]"><section className="relative overflow-hidden rounded-[28px] border p-5 sm:p-7" style={{ borderColor: `${selected.color}55`, background: `linear-gradient(145deg, ${selected.accent}, rgba(7,13,10,0.94) 42%, rgba(5,9,7,0.98))`, boxShadow: `0 26px 60px ${selected.color}12` }}><div className="absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl" style={{ background: selected.color, opacity: 0.16 }} /><div className="relative"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.16em]" style={{ color: selected.color }}>Selected operating node</p><div className="mt-3 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border" style={{ borderColor: `${selected.color}70`, background: `${selected.color}18`, color: selected.color }}>{(() => { const Icon = NODE_ICONS[selected.id] ?? Layers3; return <Icon size={22} />; })()}</span><div><p className="text-[10px] font-black uppercase tracking-[0.13em] text-white/42">{selected.lane}</p><h2 className="mt-1 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{selected.title}</h2></div></div></div><button onClick={() => navigate("/roadmap")} className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-black/20 px-3 text-[9px] font-black uppercase tracking-[0.09em] text-white/60 transition hover:border-white/[0.30] hover:text-white"><Target size={13} /> Roadmap</button></div><p className="mt-6 max-w-3xl text-sm leading-6 text-white/67">{selected.description}</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-white/[0.10] bg-black/20 p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: selected.color }}>Signals watched</p><div className="mt-3 grid gap-2">{selected.signals.map((signal) => <div key={signal} className="flex items-center gap-2 text-xs text-white/70"><Activity size={13} style={{ color: selected.color }} />{signal}</div>)}</div></div><div className="rounded-2xl border border-white/[0.10] bg-black/20 p-4"><p className="text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: selected.color }}>Outputs created</p><div className="mt-3 grid gap-2">{selected.outputs.map((output) => <div key={output} className="flex items-center gap-2 text-xs text-white/70"><CheckCircle2 size={13} style={{ color: selected.color }} />{output}</div>)}</div></div></div>{selected.routes?.length ? <div className="mt-5 flex flex-wrap gap-2">{selected.routes.map((route) => <button key={route.path} onClick={() => navigate(route.path)} className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[10px] font-black uppercase tracking-[0.08em] transition hover:brightness-125" style={{ borderColor: `${selected.color}55`, background: `${selected.color}12`, color: selected.color }}>{route.label}<ArrowRight size={13} /></button>)}</div> : null}</div></section>

        <aside className="rounded-[28px] border border-violet-300/[0.20] bg-[linear-gradient(155deg,rgba(167,139,250,0.10),rgba(8,12,10,0.94)_48%,rgba(8,12,10,0.98))] p-5 sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-violet-200">Decision loop</p><h2 className="mt-2 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Observe. Decide. Improve.</h2></div><RefreshCw className="text-violet-200" size={22} /></div><div className="mt-6 grid gap-3">{["Demand and activation expose where new athletes lose momentum.", "Training and coaching evidence show what produces meaningful progress.", "Revenue and support signals show where trust, access, or communication needs work.", "Operations converts evidence into a ranked release and service priority queue."].map((detail, index) => <div key={detail} className="flex gap-3 rounded-2xl border border-white/[0.10] bg-black/20 p-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-300/[0.12] text-[10px] font-black text-violet-100">0{index + 1}</span><p className="pt-0.5 text-xs leading-5 text-white/66">{detail}</p></div>)}</div><div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#aaff00]/20 bg-[#aaff00]/[0.045] p-4"><Zap size={16} className="mt-0.5 shrink-0 text-[#aaff00]" /><p className="text-xs leading-5 text-white/72">A better operating model does not add meetings. It makes every athlete, coach, customer, and engineering signal easier to turn into the next best action.</p></div></aside></div></section>

      <section className="mx-auto max-w-[1520px] px-4 pb-14 pt-6 sm:px-6 lg:px-8"><div className="rounded-[28px] border border-white/[0.10] bg-[#08100c]/80 p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#aaff00]">Operating cadence</p><h2 className="mt-2 text-4xl font-black uppercase leading-none sm:text-5xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>A rhythm for the system behind the reps.</h2></div><span className="rounded-full border border-white/[0.12] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] text-white/44">No new video rendering required</span></div><div className="mt-7 grid gap-3 md:grid-cols-2 xl:grid-cols-4">{CADENCE.map((item, index) => { const Icon = item.icon; return <motion.div key={item.title} initial={reduceMotion ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ delay: reduceMotion ? 0 : index * 0.05 }} className="relative overflow-hidden rounded-2xl border border-white/[0.10] bg-black/20 p-4"><div className="absolute inset-x-4 top-0 h-px" style={{ background: item.color }} /><span className="flex h-9 w-9 items-center justify-center rounded-xl border" style={{ borderColor: `${item.color}60`, background: `${item.color}14`, color: item.color }}><Icon size={17} /></span><p className="mt-4 text-[9px] font-black uppercase tracking-[0.13em]" style={{ color: item.color }}>{item.time}</p><h3 className="mt-1 text-2xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{item.title}</h3><p className="mt-3 text-xs leading-5 text-white/52">{item.detail}</p></motion.div>; })}</div><div className="mt-7 grid gap-3 rounded-2xl border border-cyan-300/[0.18] bg-cyan-300/[0.04] p-4 md:grid-cols-[auto_1fr_auto] md:items-center"><span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/[0.08] text-cyan-100"><Network size={19} /></span><p className="text-sm leading-6 text-cyan-50/75">The architecture is designed to help leaders see ownership and handoffs—not replace functional expertise. Select a node above to inspect its operator, signals, outputs, and currently connected platform surface.</p><Link href="/platform-blueprint" className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.1em] text-cyan-100 transition hover:text-white">Open platform blueprint <ChevronRight size={14} /></Link></div></div></section>
      {!request.share && user?.role === "admin" && <div className="mx-auto max-w-[1520px] px-4 pb-12 sm:px-6 lg:px-8"><ArchitectureSnapshotLibrary view={view} selectedNodeId={selectedId} audience={audience} /></div>}
    </main>
  );
}
