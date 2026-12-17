import { useMemo } from "react";
import { ArrowUpRight, BookMarked, ChevronLeft, ExternalLink, Loader2, MapPin, RefreshCw, Sparkles, Trophy } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

const SECTIONS = [
  {
    id: "high_school" as const,
    eyebrow: "Friday Night to Final Buzzer",
    title: "High School Sports",
    color: "#aaff00",
    image: "/manus-storage/high-school-stadium_e425ce7f.jpg",
    visualCredit: "Denton Record-Chronicle",
    description: "Weekly movement across prep athletics, recruits, rivalries, and rising programs.",
  },
  {
    id: "college" as const,
    eyebrow: "Campus Competition",
    title: "College Sports",
    color: "#7dd3fc",
    image: "/manus-storage/college-arena_34e9a3b0.jpg",
    visualCredit: "The Daily Wildcat",
    description: "The college storylines shaping the next wave of athletes and performance culture.",
  },
  {
    id: "pro" as const,
    eyebrow: "The Performance Standard",
    title: "Pro Sports",
    color: "#fb923c",
    image: "/manus-storage/pro-stadium_47780ee7.jpg",
    visualCredit: "Times Argus",
    description: "Professional trends, game-breaking moments, and the standards worth studying.",
  },
];

const TEXAS_SPOTLIGHT = [
  { name: "APEC Fort Worth & DFW", url: "https://teamapec.com/fort-worth-dfw/", note: "Training facility and athlete-performance programming in Fort Worth and DFW." },
  { name: "Game On Fort Worth", url: "https://www.gameonfw.com/", note: "North Texas multi-sport facilities, camps, leagues, and event space." },
  { name: "Athlete Lab Fort Worth", url: "https://www.athletelabtraining.com/fort-worth-texas", note: "Athletic performance training center serving the Fort Worth area." },
  { name: "In Phase Training", url: "https://www.inphasetraining.com/", note: "Dallas sports performance coaching with individual and team training." },
];

function compactDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Current story";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function SportsDesk() {
  const { isAuthenticated, loading } = useAuth();
  const utils = trpc.useUtils();
  const liveBrief = trpc.sportsDesk.liveBrief.useQuery(undefined, { refetchOnWindowFocus: false });
  const savedIssues = trpc.sportsDesk.listSavedIssues.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const saveIssue = trpc.sportsDesk.saveIssue.useMutation({
    onSuccess: () => {
      utils.sportsDesk.listSavedIssues.invalidate();
      toast.success("Sports Desk edition saved to your private library.");
    },
    onError: (error) => toast.error(error.message),
  });

  const sectionStories = useMemo(() => new Map((liveBrief.data?.sections ?? []).map((section) => [section.section, section.stories])), [liveBrief.data]);
  const generatedLabel = liveBrief.data?.generatedAt ? new Date(liveBrief.data.generatedAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "Refreshing live desk";

  const saveCurrentIssue = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl("/sports-desk");
      return;
    }
    const sections = SECTIONS.map((section) => ({ section: section.id, stories: sectionStories.get(section.id) ?? [] }));
    saveIssue.mutate({
      title: `Sports Desk · ${new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`,
      sections,
      texasSpotlight: TEXAS_SPOTLIGHT,
    });
  };

  return (
    <main className="min-h-screen bg-[#060b0a] pb-16 text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060b0a]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link href="/simulator" className="flex h-10 items-center gap-1.5 rounded-xl px-2 text-sm text-white/55 transition hover:bg-white/5 hover:text-white"><ChevronLeft size={17} /> Simulator</Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#aaff00] text-[#07100d]"><Trophy size={15} /></span><p className="truncate text-sm font-black uppercase tracking-[0.11em]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Sports Desk</p></div>
          </div>
          <button onClick={() => liveBrief.refetch()} disabled={liveBrief.isFetching} className="flex h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-bold text-white/70 transition hover:border-[#aaff00]/50 hover:text-[#aaff00] disabled:opacity-50"><RefreshCw size={14} className={liveBrief.isFetching ? "animate-spin" : ""} /> <span className="hidden sm:inline">Refresh desk</span></button>
          <button onClick={saveCurrentIssue} disabled={saveIssue.isPending || loading} className="flex h-10 items-center gap-2 rounded-xl border border-[#aaff00]/40 bg-[#aaff00]/10 px-3 text-xs font-black uppercase tracking-[0.06em] text-[#aaff00] transition hover:bg-[#aaff00]/20 disabled:opacity-50"><BookMarked size={14} /> <span className="hidden sm:inline">{isAuthenticated ? "Save edition" : "Sign in to save"}</span></button>
        </div>
      </header>

      <section className="relative isolate overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_28%,rgba(170,255,0,0.17),transparent_30%),radial-gradient(circle_at_10%_80%,rgba(56,189,248,0.12),transparent_28%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.3fr_0.7fr] lg:py-16">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs font-black uppercase tracking-[0.16em] text-[#aaff00]"><Sparkles size={14} /> Cone Drill Builder presents</div>
            <h1 className="max-w-3xl text-5xl font-black uppercase leading-[0.88] tracking-[-0.04em] sm:text-7xl" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>The athletes&apos; <span className="text-[#aaff00]">sports desk.</span></h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/60">A living sports newsletter for the performance-minded athlete—prep, college, and pro headlines alongside the people building the next generation of DFW sport.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-white/45"><span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">Live feed: {generatedLabel}</span><span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">On-demand, not automated email</span></div>
          </div>
          <aside className="self-end rounded-3xl border border-[#aaff00]/20 bg-[#0a1410]/75 p-5 shadow-2xl shadow-black/30 backdrop-blur-sm">
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#aaff00]">How it works</p>
            <div className="mt-4 space-y-4">
              {["Refresh for current sports headlines", "Open the original story from its publisher", "Save your selected edition privately"].map((step, index) => <div key={step} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#aaff00] text-[11px] font-black text-[#07100d]">0{index + 1}</span><p className="text-sm leading-5 text-white/65">{step}</p></div>)}
            </div>
          </aside>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
        <Link href="/athletehub-newsletter" className="group flex flex-wrap items-center justify-between gap-6 border border-[#aaff00]/30 bg-gradient-to-r from-[#aaff00]/10 to-transparent p-6 sm:p-8">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#aaff00]">The Next Rep / AthleteHub Spotlight</p><h2 className="mt-2 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Your game. Your story. Your next move.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">Explore a cinematic, interactive AthleteHub promotional edition with two original Nano Banana 2 visuals and a profile-preparation checklist.</p></div>
          <span className="flex min-h-11 items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#aaff00]">Open newsletter <ArrowUpRight size={18} /></span>
        </Link>
        {liveBrief.isLoading ? <div className="flex min-h-72 items-center justify-center"><Loader2 className="animate-spin text-[#aaff00]" size={30} /></div> : SECTIONS.map((section) => {
          const stories = sectionStories.get(section.id) ?? [];
          return <section key={section.id} className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]">
            <div className="grid lg:grid-cols-[0.72fr_1.28fr]">
              <div className="relative min-h-[280px] overflow-hidden p-6 sm:p-8">
                <img src={section.image} alt={`${section.title} stadium scene`} className="absolute inset-0 h-full w-full object-cover opacity-55" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07100d] via-[#07100d]/66 to-[#07100d]/10" />
                <div className="relative flex h-full flex-col justify-end">
                  <p className="text-[11px] font-black uppercase tracking-[0.16em]" style={{ color: section.color }}>{section.eyebrow}</p>
                  <h2 className="mt-2 text-4xl font-black uppercase tracking-[-0.02em]" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>{section.title}</h2>
                  <p className="mt-3 max-w-sm text-sm leading-6 text-white/65">{section.description}</p>
                  <p className="mt-5 text-[10px] text-white/35">Editorial visual: {section.visualCredit}</p>
                </div>
              </div>
              <div className="divide-y divide-white/[0.07]">
                {stories.length > 0 ? stories.slice(0, 5).map((story, index) => <a key={`${story.url}-${index}`} href={story.url} target="_blank" rel="noreferrer" className="group flex gap-4 p-5 transition hover:bg-white/[0.035] sm:p-6">
                  <span className="mt-0.5 text-xs font-black" style={{ color: section.color }}>0{index + 1}</span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-6 text-white/86 transition group-hover:text-white">{story.title}</span><span className="mt-2 flex items-center gap-2 text-[11px] text-white/42"><span>{story.source}</span><span className="h-1 w-1 rounded-full bg-white/25" /><span>{compactDate(story.publishedAt)}</span></span></span>
                  <ExternalLink size={15} className="mt-1 shrink-0 text-white/35 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>) : <div className="p-8 text-sm text-white/45">The live feed is temporarily quiet. Use Refresh desk to try again.</div>}
              </div>
            </div>
          </section>;
        })}

        <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-orange-300/20 bg-gradient-to-br from-orange-500/[0.11] to-transparent p-7">
            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.15em] text-orange-300"><MapPin size={14} /> Texas Spotlight</div>
            <h2 className="mt-3 text-4xl font-black uppercase leading-none" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>DFW builders of the next rep.</h2>
            <p className="mt-4 text-sm leading-6 text-white/58">A useful, editorially curated directory of local training and sport organizations. These links are not paid placements.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {TEXAS_SPOTLIGHT.map((business) => <a key={business.name} href={business.url} target="_blank" rel="noreferrer" className="group rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-orange-300/40 hover:bg-orange-300/[0.06]"><p className="flex items-start justify-between gap-3 text-sm font-black text-white/90">{business.name}<ArrowUpRight size={16} className="shrink-0 text-orange-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></p><p className="mt-2 text-xs leading-5 text-white/48">{business.note}</p></a>)}
          </div>
        </section>

        {isAuthenticated && (savedIssues.data?.length ?? 0) > 0 && <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-7"><div className="flex items-center justify-between"><div><p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#aaff00]">Private library</p><h2 className="mt-1 text-3xl font-black uppercase" style={{ fontFamily: "Barlow Condensed, sans-serif" }}>Saved editions</h2></div><span className="text-xs text-white/42">{savedIssues.data?.length ?? 0} saved</span></div><div className="mt-5 grid gap-3 md:grid-cols-3">{savedIssues.data?.slice(0, 3).map((issue) => <div key={issue.id} className="rounded-2xl border border-white/10 bg-black/20 p-4"><p className="text-sm font-bold text-white/82">{issue.title}</p><p className="mt-2 text-xs text-white/40">Saved {new Date(issue.createdAt).toLocaleDateString()}</p></div>)}</div></section>}
      </div>
    </main>
  );
}
