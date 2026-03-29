// ============================================================
// Home — Cone Drill Builder Application
// Design: Sports Command Center — Dark Tactical Dashboard
// Features:
//   • Drill Library with sport/search filtering
//   • Full simulation of every drill with animated athlete
//   • Auto-Play All Drills mode (runs all drills sequentially)
//   • Prev/Next drill navigation
//   • Custom Builder mode
// ============================================================

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, RotateCcw, Eye, EyeOff, Tag, Zap,
  Layers, Settings2, X, Search, Gauge, BookOpen, Hammer,
  SkipForward, SkipBack, ListVideo, ChevronRight
} from "lucide-react";
import DrillCanvas from "@/components/DrillCanvas";
import DrillCard from "@/components/DrillCard";
import DrillStats from "@/components/DrillStats";
import CustomDrillBuilder from "@/components/CustomDrillBuilder";
import MovementLegend from "@/components/MovementLegend";
import DrillOverviewBar from "@/components/DrillOverviewBar";
import { DRILLS, ALL_SPORTS, SPORT_COLORS } from "@/lib/drillData";
import type { Drill, Sport, ConePosition } from "@/lib/drillData";

const FIELD_BG =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/field-bg-b3aan3agvsxKxMDMEwktvy.webp";

type AppMode = "library" | "custom";

// Delay between drills in auto-play mode (ms)
const AUTO_PLAY_DELAY = 1800;

export default function Home() {
  const [appMode, setAppMode] = useState<AppMode>("library");

  // Drill selection
  const [selectedDrill, setSelectedDrill] = useState<Drill | null>(DRILLS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [animKey, setAnimKey] = useState(0);

  // Auto-play all drills
  const [autoPlayAll, setAutoPlayAll] = useState(false);
  const [autoPlayIndex, setAutoPlayIndex] = useState(0);
  const autoPlayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sidebar / filter state
  const [selectedSport, setSelectedSport] = useState<Sport>("All Sports");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPath, setShowPath] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [statsOpen, setStatsOpen] = useState(true);
  const [mobilePanel, setMobilePanel] = useState<"library" | "stats" | null>(null);

  // Custom builder
  const [customCones, setCustomCones] = useState<ConePosition[]>([]);

  // Sidebar scroll ref for auto-scrolling to active drill
  const sidebarListRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLDivElement>(null);

  // Filtered drills
  const filteredDrills = DRILLS.filter((drill) => {
    const matchesSport = selectedSport === "All Sports" || drill.sports.includes(selectedSport);
    const matchesSearch =
      searchQuery === "" ||
      drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.sports.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSport && matchesSearch;
  });

  // Current drill index in DRILLS array
  const currentDrillIndex = DRILLS.findIndex((d) => d.id === selectedDrill?.id);

  // ── Drill selection ──
  const handleSelectDrill = useCallback((drill: Drill) => {
    setSelectedDrill(drill);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, []);

  // ── Play / Pause ──
  const handlePlay = () => {
    if (!selectedDrill) return;
    if (!isPlaying) setAnimKey((k) => k + 1);
    setIsPlaying((p) => !p);
  };

  // ── Reset ──
  const handleReset = () => {
    setIsPlaying(false);
    setAutoPlayAll(false);
    if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    setAnimKey((k) => k + 1);
  };

  // ── Next drill ──
  const handleNext = useCallback(() => {
    const nextIdx = (currentDrillIndex + 1) % DRILLS.length;
    setSelectedDrill(DRILLS[nextIdx]);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, [currentDrillIndex]);

  // ── Prev drill ──
  const handlePrev = useCallback(() => {
    const prevIdx = (currentDrillIndex - 1 + DRILLS.length) % DRILLS.length;
    setSelectedDrill(DRILLS[prevIdx]);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, [currentDrillIndex]);

  // ── Auto-play all drills ──
  const handleToggleAutoPlay = () => {
    if (autoPlayAll) {
      // Stop auto-play
      setAutoPlayAll(false);
      setIsPlaying(false);
      if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    } else {
      // Start auto-play from current drill
      setAutoPlayAll(true);
      setAutoPlayIndex(currentDrillIndex >= 0 ? currentDrillIndex : 0);
      setSelectedDrill(DRILLS[currentDrillIndex >= 0 ? currentDrillIndex : 0]);
      setAnimKey((k) => k + 1);
      setIsPlaying(true);
    }
  };

  // ── Auto-play: on drill complete, advance to next ──
  const handleAnimComplete = useCallback(() => {
    setIsPlaying(false);
    if (autoPlayAll) {
      autoPlayTimeoutRef.current = setTimeout(() => {
        setAutoPlayIndex((prev) => {
          const nextIdx = (prev + 1) % DRILLS.length;
          setSelectedDrill(DRILLS[nextIdx]);
          setAnimKey((k) => k + 1);
          setIsPlaying(true);
          return nextIdx;
        });
      }, AUTO_PLAY_DELAY);
    }
  }, [autoPlayAll]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    };
  }, []);

  // Auto-scroll sidebar to active drill card
  useEffect(() => {
    if (activeCardRef.current && sidebarListRef.current) {
      activeCardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedDrill?.id]);

  const handleModeSwitch = (mode: AppMode) => {
    setAppMode(mode);
    setIsPlaying(false);
    setAutoPlayAll(false);
    if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    setAnimKey((k) => k + 1);
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "#0A0D12" }}>

      {/* ── TOP NAV ── */}
      <header
        className="flex-shrink-0 flex items-center justify-between px-4 h-12 border-b"
        style={{ borderColor: "rgba(170,255,0,0.1)", background: "rgba(10,13,18,0.98)" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-sm flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(170,255,0,0.12)", border: "1px solid rgba(170,255,0,0.3)" }}
          >
            <span style={{ fontSize: "15px" }}>🔺</span>
          </div>
          <div>
            <h1
              className="text-sm leading-none"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#AAFF00",
                textShadow: "0 0 10px rgba(170,255,0,0.4)",
              }}
            >
              Cone Drill Builder
            </h1>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Change of Direction Simulator
            </p>
          </div>
        </div>

        {/* Mode tabs */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleModeSwitch("library")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: appMode === "library" ? "rgba(170,255,0,0.12)" : "transparent",
              border: `1px solid ${appMode === "library" ? "rgba(170,255,0,0.35)" : "rgba(255,255,255,0.08)"}`,
              color: appMode === "library" ? "#AAFF00" : "rgba(255,255,255,0.4)",
            }}
          >
            <BookOpen size={12} />
            <span className="hidden sm:inline">Drill Library</span>
          </button>
          <button
            onClick={() => handleModeSwitch("custom")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: appMode === "custom" ? "rgba(249,115,22,0.12)" : "transparent",
              border: `1px solid ${appMode === "custom" ? "rgba(249,115,22,0.35)" : "rgba(255,255,255,0.08)"}`,
              color: appMode === "custom" ? "#F97316" : "rgba(255,255,255,0.4)",
            }}
          >
            <Hammer size={12} />
            <span className="hidden sm:inline">Custom Builder</span>
          </button>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <button
            className="md:hidden p-1.5 rounded-sm text-muted-foreground hover:text-foreground"
            style={{ border: "1px solid rgba(255,255,255,0.1)" }}
            onClick={() => setMobilePanel(mobilePanel === "library" ? null : "library")}
          >
            <Layers size={14} />
          </button>
          <button
            className="md:hidden p-1.5 rounded-sm text-muted-foreground hover:text-foreground"
            style={{ border: "1px solid rgba(255,255,255,0.1)" }}
            onClick={() => setMobilePanel(mobilePanel === "stats" ? null : "stats")}
          >
            <Settings2 size={14} />
          </button>

          <button
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs transition-all"
            style={{
              border: `1px solid ${showPath ? "rgba(170,255,0,0.3)" : "rgba(255,255,255,0.1)"}`,
              color: showPath ? "#AAFF00" : "rgba(255,255,255,0.4)",
              background: showPath ? "rgba(170,255,0,0.08)" : "transparent",
            }}
            onClick={() => setShowPath((p) => !p)}
          >
            {showPath ? <Eye size={12} /> : <EyeOff size={12} />}
            Path
          </button>

          <button
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs transition-all"
            style={{
              border: `1px solid ${showLabels ? "rgba(170,255,0,0.3)" : "rgba(255,255,255,0.1)"}`,
              color: showLabels ? "#AAFF00" : "rgba(255,255,255,0.4)",
              background: showLabels ? "rgba(170,255,0,0.08)" : "transparent",
            }}
            onClick={() => setShowLabels((l) => !l)}
          >
            <Tag size={12} />
            Labels
          </button>

          <div
            className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs"
            style={{ border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.35)" }}
          >
            <Zap size={11} />
            {DRILLS.length} Drills
          </div>
        </div>
      </header>

      {/* ── OVERVIEW BAR ── */}
      <DrillOverviewBar />

      {/* ── AUTO-PLAY PROGRESS BAR ── */}
      <AnimatePresence>
        {autoPlayAll && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex-shrink-0 border-b overflow-hidden"
            style={{ borderColor: "rgba(170,255,0,0.15)", background: "rgba(10,13,18,0.98)" }}
          >
            <div className="flex items-center gap-3 px-4 py-1.5">
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400"></span>
                </span>
                <span
                  className="text-xs"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#AAFF00",
                  }}
                >
                  Auto-Simulating All Drills
                </span>
              </div>

              {/* Drill queue pills */}
              <div className="flex items-center gap-1 overflow-x-auto flex-1" style={{ scrollbarWidth: "none" }}>
                {DRILLS.map((drill, idx) => (
                  <div
                    key={drill.id}
                    className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] transition-all"
                    style={{
                      background:
                        idx === autoPlayIndex
                          ? `${drill.color}25`
                          : idx < autoPlayIndex
                          ? "rgba(170,255,0,0.06)"
                          : "rgba(255,255,255,0.03)",
                      border: `1px solid ${
                        idx === autoPlayIndex
                          ? `${drill.color}60`
                          : idx < autoPlayIndex
                          ? "rgba(170,255,0,0.2)"
                          : "rgba(255,255,255,0.06)"
                      }`,
                      color:
                        idx === autoPlayIndex
                          ? drill.color
                          : idx < autoPlayIndex
                          ? "rgba(170,255,0,0.5)"
                          : "rgba(255,255,255,0.25)",
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {idx < autoPlayIndex && "✓ "}
                    {idx === autoPlayIndex && (
                      <span className="mr-0.5" style={{ color: drill.color }}>▶ </span>
                    )}
                    {drill.shortName}
                  </div>
                ))}
              </div>

              <span className="text-xs text-muted-foreground flex-shrink-0">
                {autoPlayIndex + 1} / {DRILLS.length}
              </span>
            </div>

            {/* Progress track */}
            <div className="h-0.5 w-full" style={{ background: "rgba(255,255,255,0.06)" }}>
              <motion.div
                className="h-full"
                style={{ background: "#AAFF00", boxShadow: "0 0 8px rgba(170,255,0,0.6)" }}
                animate={{ width: `${((autoPlayIndex + 1) / DRILLS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN LAYOUT ── */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── LEFT SIDEBAR ── */}
        <AnimatePresence>
          {(sidebarOpen || mobilePanel === "library") && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 flex flex-col overflow-hidden"
              style={{
                borderRight: "1px solid rgba(170,255,0,0.1)",
                background: "rgba(12,15,20,0.98)",
                position: mobilePanel === "library" ? "absolute" : "relative",
                zIndex: mobilePanel === "library" ? 50 : "auto",
                height: "100%",
                width: mobilePanel === "library" ? "280px" : undefined,
              }}
            >
              {/* Sidebar header */}
              <div
                className="flex-shrink-0 px-3 py-2.5 border-b"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h2
                    className="text-xs"
                    style={{
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "rgba(255,255,255,0.5)",
                    }}
                  >
                    Drill Library
                    <span
                      className="ml-2 px-1.5 py-0.5 rounded-sm text-[10px]"
                      style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00" }}
                    >
                      {filteredDrills.length}
                    </span>
                  </h2>
                  <button
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => { setSidebarOpen(false); setMobilePanel(null); }}
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Search */}
                <div className="relative mb-2">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search drills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-7 pr-3 py-1.5 rounded-sm text-xs bg-transparent outline-none"
                    style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.8)" }}
                  />
                </div>

                {/* Sport filters */}
                <div className="flex gap-1 flex-wrap">
                  {ALL_SPORTS.slice(0, 5).map((sport) => (
                    <button
                      key={sport}
                      onClick={() => setSelectedSport(sport)}
                      className="sport-tag transition-all"
                      style={{
                        backgroundColor: selectedSport === sport ? `${SPORT_COLORS[sport]}25` : "rgba(255,255,255,0.04)",
                        color: selectedSport === sport ? SPORT_COLORS[sport] : "rgba(255,255,255,0.35)",
                        border: `1px solid ${selectedSport === sport ? `${SPORT_COLORS[sport]}50` : "rgba(255,255,255,0.08)"}`,
                      }}
                    >
                      {sport === "All Sports" ? "All" : sport}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1 flex-wrap mt-1">
                  {ALL_SPORTS.slice(5).map((sport) => (
                    <button
                      key={sport}
                      onClick={() => setSelectedSport(sport)}
                      className="sport-tag transition-all"
                      style={{
                        backgroundColor: selectedSport === sport ? `${SPORT_COLORS[sport]}25` : "rgba(255,255,255,0.04)",
                        color: selectedSport === sport ? SPORT_COLORS[sport] : "rgba(255,255,255,0.35)",
                        border: `1px solid ${selectedSport === sport ? `${SPORT_COLORS[sport]}50` : "rgba(255,255,255,0.08)"}`,
                      }}
                    >
                      {sport}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drill list */}
              <div ref={sidebarListRef} className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
                {filteredDrills.length === 0 ? (
                  <div className="text-center py-8 text-xs text-muted-foreground">
                    No drills match your filters
                  </div>
                ) : (
                  filteredDrills.map((drill) => {
                    const isActive = selectedDrill?.id === drill.id;
                    return (
                      <div key={drill.id} ref={isActive ? activeCardRef : null}>
                        <DrillCard
                          drill={drill}
                          isActive={isActive}
                          onClick={() => {
                            handleSelectDrill(drill);
                            setMobilePanel(null);
                            // Stop auto-play when manually selecting
                            if (autoPlayAll) {
                              setAutoPlayAll(false);
                              if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
                            }
                          }}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Sidebar toggle when closed */}
        {!sidebarOpen && (
          <button
            className="flex-shrink-0 w-8 flex items-center justify-center border-r transition-all hover:bg-white/5"
            style={{ borderColor: "rgba(170,255,0,0.1)" }}
            onClick={() => setSidebarOpen(true)}
          >
            <Layers size={14} style={{ color: "rgba(170,255,0,0.5)" }} />
          </button>
        )}

        {/* ── CENTER — Canvas ── */}
        <div className="flex-1 flex flex-col overflow-hidden">

          {appMode === "library" ? (
            <>
              {/* ── Drill name banner ── */}
              {selectedDrill && (
                <div
                  className="flex-shrink-0 flex items-center justify-between px-4 py-1.5 border-b"
                  style={{
                    borderColor: "rgba(255,255,255,0.06)",
                    background: "rgba(10,13,18,0.9)",
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: selectedDrill.color, boxShadow: `0 0 6px ${selectedDrill.color}` }}
                    />
                    <span
                      className="text-sm font-bold truncate"
                      style={{
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        color: selectedDrill.color,
                      }}
                    >
                      {selectedDrill.name}
                    </span>
                    <span
                      className="text-xs text-muted-foreground hidden sm:block flex-shrink-0"
                    >
                      — {selectedDrill.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                    <span>{currentDrillIndex + 1}</span>
                    <ChevronRight size={10} />
                    <span>{DRILLS.length}</span>
                  </div>
                </div>
              )}

              {/* Field canvas */}
              <div
                className="flex-1 relative overflow-hidden"
                style={{
                  backgroundImage: `url(${FIELD_BG})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="absolute inset-0" style={{ background: "rgba(8,12,16,0.72)" }} />
                <div className="absolute inset-0 p-4">
                  <DrillCanvas
                    key={animKey}
                    drill={selectedDrill}
                    isPlaying={isPlaying}
                    speed={speed}
                    onAnimationComplete={handleAnimComplete}
                    showPath={showPath}
                    showLabels={showLabels}
                    autoPlayMode={autoPlayAll}
                  />
                </div>

                {!selectedDrill && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
                        style={{ background: "rgba(170,255,0,0.06)", border: "1px solid rgba(170,255,0,0.2)" }}
                      >
                        <span style={{ fontSize: "36px" }}>🔺</span>
                      </div>
                      <p
                        className="text-lg"
                        style={{
                          fontFamily: "Barlow Condensed, sans-serif",
                          fontWeight: 700,
                          color: "rgba(170,255,0,0.7)",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                        }}
                      >
                        Select a Drill
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Choose from the library to begin</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Movement legend */}
              <MovementLegend />

              {/* ── Playback controls ── */}
              <div
                className="flex-shrink-0 flex items-center gap-2 px-3 py-2 border-t"
                style={{ borderColor: "rgba(170,255,0,0.1)", background: "rgba(10,13,18,0.98)" }}
              >
                {/* Prev */}
                <button
                  onClick={handlePrev}
                  disabled={!selectedDrill}
                  className="p-1.5 rounded-sm disabled:opacity-30 transition-all hover:bg-white/5"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
                  title="Previous drill"
                >
                  <SkipBack size={14} />
                </button>

                {/* Play/Pause */}
                <motion.button
                  onClick={handlePlay}
                  disabled={!selectedDrill || autoPlayAll}
                  className="flex items-center gap-2 px-4 py-1.5 rounded-sm text-sm font-bold disabled:opacity-40 transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    background: isPlaying && !autoPlayAll ? "rgba(249,115,22,0.15)" : "rgba(170,255,0,0.12)",
                    border: `1px solid ${isPlaying && !autoPlayAll ? "rgba(249,115,22,0.4)" : "rgba(170,255,0,0.35)"}`,
                    color: isPlaying && !autoPlayAll ? "#F97316" : "#AAFF00",
                    boxShadow: isPlaying && !autoPlayAll ? "0 0 12px rgba(249,115,22,0.2)" : "0 0 12px rgba(170,255,0,0.15)",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isPlaying && !autoPlayAll ? <Pause size={14} /> : <Play size={14} />}
                  {isPlaying && !autoPlayAll ? "Pause" : "Play"}
                </motion.button>

                {/* Reset */}
                <button
                  onClick={handleReset}
                  disabled={!selectedDrill}
                  className="p-1.5 rounded-sm disabled:opacity-30 transition-all hover:bg-white/5"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
                  title="Reset"
                >
                  <RotateCcw size={14} />
                </button>

                {/* Next */}
                <button
                  onClick={handleNext}
                  disabled={!selectedDrill}
                  className="p-1.5 rounded-sm disabled:opacity-30 transition-all hover:bg-white/5"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
                  title="Next drill"
                >
                  <SkipForward size={14} />
                </button>

                {/* Divider */}
                <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

                {/* Auto-Play All button */}
                <motion.button
                  onClick={handleToggleAutoPlay}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    background: autoPlayAll ? "rgba(168,85,247,0.2)" : "rgba(168,85,247,0.08)",
                    border: `1px solid ${autoPlayAll ? "rgba(168,85,247,0.6)" : "rgba(168,85,247,0.25)"}`,
                    color: autoPlayAll ? "#C084FC" : "rgba(168,85,247,0.7)",
                    boxShadow: autoPlayAll ? "0 0 12px rgba(168,85,247,0.25)" : "none",
                  }}
                  whileTap={{ scale: 0.95 }}
                  title="Simulate every drill automatically"
                >
                  <ListVideo size={13} />
                  <span className="hidden sm:inline">
                    {autoPlayAll ? "Stop All" : "Simulate All"}
                  </span>
                </motion.button>

                {/* Speed */}
                <div className="flex items-center gap-1.5 ml-1">
                  <Gauge size={12} style={{ color: "rgba(255,255,255,0.35)" }} />
                  <div className="flex gap-0.5">
                    {[0.5, 1, 1.5, 2].map((s) => (
                      <button
                        key={s}
                        onClick={() => setSpeed(s)}
                        className="px-1.5 py-0.5 rounded-sm text-xs transition-all"
                        style={{
                          background: speed === s ? "rgba(170,255,0,0.15)" : "transparent",
                          border: `1px solid ${speed === s ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.08)"}`,
                          color: speed === s ? "#AAFF00" : "rgba(255,255,255,0.35)",
                          fontFamily: "Barlow Condensed, sans-serif",
                          fontWeight: 700,
                          fontSize: "11px",
                        }}
                      >
                        {s}×
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick stats */}
                {selectedDrill && (
                  <div className="ml-auto hidden lg:flex items-center gap-3 text-xs text-muted-foreground">
                    <span>
                      <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.coneCount}</span> cones
                    </span>
                    <span>
                      <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.directionChanges}</span> cuts
                    </span>
                    <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.totalDistance}</span>
                    <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.estimatedTime}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* ── CUSTOM BUILDER MODE ── */
            <div
              className="flex-1 relative overflow-hidden"
              style={{
                backgroundImage: `url(${FIELD_BG})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0" style={{ background: "rgba(8,12,16,0.78)" }} />
              <div className="absolute inset-0 flex flex-col">
                <CustomDrillBuilder
                  cones={customCones}
                  onConesChange={setCustomCones}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL — Drill Stats ── */}
        <AnimatePresence>
          {(statsOpen || mobilePanel === "stats") && appMode === "library" && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 flex flex-col overflow-hidden"
              style={{
                borderLeft: "1px solid rgba(170,255,0,0.1)",
                background: "rgba(12,15,20,0.98)",
                position: mobilePanel === "stats" ? "absolute" : "relative",
                right: mobilePanel === "stats" ? 0 : undefined,
                zIndex: mobilePanel === "stats" ? 50 : "auto",
                height: "100%",
                width: mobilePanel === "stats" ? "260px" : undefined,
              }}
            >
              <div
                className="flex-shrink-0 flex items-center justify-between px-3 py-2.5 border-b"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}
              >
                <h2
                  className="text-xs"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.5)",
                  }}
                >
                  Drill Details
                </h2>
                <button
                  className="text-muted-foreground hover:text-foreground"
                  onClick={() => { setStatsOpen(false); setMobilePanel(null); }}
                >
                  <X size={14} />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <DrillStats drill={selectedDrill} />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Stats toggle when closed */}
        {!statsOpen && appMode === "library" && (
          <button
            className="flex-shrink-0 w-8 flex items-center justify-center border-l transition-all hover:bg-white/5"
            style={{ borderColor: "rgba(170,255,0,0.1)" }}
            onClick={() => setStatsOpen(true)}
          >
            <Settings2 size={14} style={{ color: "rgba(170,255,0,0.5)" }} />
          </button>
        )}
      </div>

      {/* Mobile overlay backdrop */}
      {mobilePanel && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobilePanel(null)}
        />
      )}
    </div>
  );
}
