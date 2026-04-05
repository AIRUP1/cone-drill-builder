// ============================================================
// Home — Cone Drill Builder Application
// Design: Sports Command Center — Dark Tactical Dashboard
// Features:
//   • Drill Library with sport/search filtering
//   • Full simulation of every drill with animated athlete
//   • Auto-Play All Drills mode
//   • Equipment overlays: Hurdles, Ladder, Bands, Sled, Prowler
//   • Progression System: Beginner → Elite training plans
//   • Custom Builder mode
// ============================================================

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, RotateCcw, Eye, EyeOff, Tag, Zap,
  Layers, X, Search, Gauge, BookOpen, Hammer,
  SkipForward, SkipBack, ListVideo, ChevronRight,
  Dumbbell, TrendingUp, Copy, Check, Video, Film
} from "lucide-react";
import DrillCanvas from "@/components/DrillCanvas";
import DrillCard from "@/components/DrillCard";
import DrillStats from "@/components/DrillStats";
import CustomDrillBuilder from "@/components/CustomDrillBuilder";
import MovementLegend from "@/components/MovementLegend";
import DrillOverviewBar from "@/components/DrillOverviewBar";
import EquipmentPanel from "@/components/EquipmentPanel";
import ProgressionSystem from "@/components/ProgressionSystem";
import { DRILLS, ALL_SPORTS, SPORT_COLORS } from "@/lib/drillData";
import type { Drill, Sport, ConePosition } from "@/lib/drillData";
import type { EquipmentType, ProgressionLevel } from "@/lib/equipmentData";
import { EQUIPMENT_CATALOG } from "@/lib/equipmentData";
import { SPORT_TO_LANDSCAPE, LANDSCAPE_LABELS, LANDSCAPE_COLORS, type LandscapeType } from "@/components/FieldLandscape";
import FieldEquipmentPlacer, { EquipmentToolbar, type PlacedEquipment, type FieldEquipmentType } from "@/components/FieldEquipmentPlacer";
import VideoAnalysisStudio from "@/components/VideoAnalysisStudio";
import VideoLibrary from "@/components/VideoLibrary";
import PositionDrillsToolbox from "@/components/PositionDrillsToolbox";
import type { PositionDrill, FootballPosition } from "@/lib/footballPositionDrills";
import LightingControl, { LIGHTING_PRESETS, type LightingConfig } from "@/components/LightingControl";
import DayNightToggle from "@/components/DayNightToggle";
import { encodeShareState, decodeShareState, hasShareParams, clearShareParams } from "@/lib/shareLink";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

const FIELD_BG =
  "https://d2xsxph8kpxj0f.cloudfront.net/310519663116715947/nDQiFc9fUrGKfyLq34ndJp/field-bg-b3aan3agvsxKxMDMEwktvy.webp";

type AppMode = "library" | "custom";
type RightPanel = "details" | "equipment" | "progression" | "video" | "library" | "football";

const AUTO_PLAY_DELAY = 1800;

export default function Home() {
  const [, navigate] = useLocation();

  const [appMode, setAppMode] = useState<AppMode>("library");

  // Drill selection
  const [selectedDrill, setSelectedDrill] = useState<Drill | null>(DRILLS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [animKey, setAnimKey] = useState(0);

  // Auto-play
  const [autoPlayAll, setAutoPlayAll] = useState(false);
  const [autoPlayIndex, setAutoPlayIndex] = useState(0);
  const autoPlayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Filters
  const [selectedSport, setSelectedSport] = useState<Sport>("All Sports");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPath, setShowPath] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobilePanel, setMobilePanel] = useState<"library" | "right" | null>(null);

  // Right panel tab
  const [rightPanel, setRightPanel] = useState<RightPanel>("details");

  // Equipment
  const [activeEquipment, setActiveEquipment] = useState<EquipmentType[]>([]);

  // Progression
  const [progressionLevel, setProgressionLevel] = useState<ProgressionLevel>("Beginner");

  // Landscape
  const [landscape, setLandscape] = useState<LandscapeType>("turf");
  const [landscapeAuto, setLandscapeAuto] = useState(true);

  // Field equipment placement
  const [placedEquipment, setPlacedEquipment] = useState<PlacedEquipment[]>([]);
  const [equipPlaceActive, setEquipPlaceActive] = useState(false);
  const [activeEquipType, setActiveEquipType] = useState<FieldEquipmentType | null>(null);

  // Custom builder
  const [customCones, setCustomCones] = useState<ConePosition[]>([]);

  // Share link state
  const [shareUrl, setShareUrl] = useState<string>("");
  const [shareCopied, setShareCopied] = useState(false);

  // Lighting
  const [lighting, setLighting] = useState<LightingConfig>(LIGHTING_PRESETS.night);
  const isDay = lighting.mode === "day";

  const handleDayNightToggle = (toDay: boolean) => {
    setLighting(toDay ? LIGHTING_PRESETS.day : LIGHTING_PRESETS.night);
  };

  // Drill dropdown
  const [drillDropdownOpen, setDrillDropdownOpen] = useState(false);
  const drillDropdownRef = useRef<HTMLDivElement>(null);

  // Close drill dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (drillDropdownRef.current && !drillDropdownRef.current.contains(e.target as Node)) {
        setDrillDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Sidebar scroll
  const activeCardRef = useRef<HTMLDivElement>(null);

  // On mount: restore state from URL share params
  useEffect(() => {
    if (hasShareParams()) {
      const s = decodeShareState();
      if (s.drillId) {
        const drill = DRILLS.find((d) => d.id === s.drillId);
        if (drill) setSelectedDrill(drill);
      }
      if (s.landscape) { setLandscape(s.landscape); setLandscapeAuto(false); }
      if (s.equipment) setActiveEquipment(s.equipment);
      if (s.speed) setSpeed(s.speed);
      if (s.showPath === false) setShowPath(false);
      if (s.showLabels === false) setShowLabels(false);
      clearShareParams();
      toast.success("Drill loaded from shared link!");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep share URL in sync with current state
  useEffect(() => {
    const url = encodeShareState({
      drillId: selectedDrill?.id,
      landscape,
      equipment: activeEquipment,
      speed,
      showPath,
      showLabels,
    });
    setShareUrl(url);
  }, [selectedDrill, landscape, activeEquipment, speed, showPath, showLabels]);

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setShareCopied(true);
      toast.success("Share link copied to clipboard!");
      setTimeout(() => setShareCopied(false), 2500);
    });
  };

  const filteredDrills = DRILLS.filter((drill) => {
    const matchesSport = selectedSport === "All Sports" || drill.sports.includes(selectedSport);
    const matchesSearch =
      searchQuery === "" ||
      drill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drill.sports.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSport && matchesSearch;
  });

  const currentDrillIndex = DRILLS.findIndex((d) => d.id === selectedDrill?.id);

  const handleSelectDrill = useCallback((drill: Drill) => {
    setSelectedDrill(drill);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, []);

  // Auto-switch landscape when drill changes
  useEffect(() => {
    if (landscapeAuto && selectedDrill) {
      const primarySport = selectedDrill.sports[0] ?? "All Sports";
      const auto = SPORT_TO_LANDSCAPE[primarySport as import("@/lib/drillData").Sport] ?? "turf";
      setLandscape(auto);
    }
  }, [selectedDrill, landscapeAuto]);

  const handlePlay = () => {
    if (!selectedDrill) return;
    if (!isPlaying) setAnimKey((k) => k + 1);
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setAutoPlayAll(false);
    if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    setAnimKey((k) => k + 1);
  };

  const handleNext = useCallback(() => {
    const nextIdx = (currentDrillIndex + 1) % DRILLS.length;
    setSelectedDrill(DRILLS[nextIdx]);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, [currentDrillIndex]);

  const handlePrev = useCallback(() => {
    const prevIdx = (currentDrillIndex - 1 + DRILLS.length) % DRILLS.length;
    setSelectedDrill(DRILLS[prevIdx]);
    setIsPlaying(false);
    setAnimKey((k) => k + 1);
  }, [currentDrillIndex]);

  const handleToggleAutoPlay = () => {
    if (autoPlayAll) {
      setAutoPlayAll(false);
      setIsPlaying(false);
      if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    } else {
      setAutoPlayAll(true);
      setAutoPlayIndex(currentDrillIndex >= 0 ? currentDrillIndex : 0);
      setSelectedDrill(DRILLS[currentDrillIndex >= 0 ? currentDrillIndex : 0]);
      setAnimKey((k) => k + 1);
      setIsPlaying(true);
    }
  };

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

  useEffect(() => {
    return () => {
      if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (activeCardRef.current) {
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
            onClick={() => setMobilePanel(mobilePanel === "right" ? null : "right")}
          >
            <Dumbbell size={14} />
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

          {/* Active equipment badges */}
          {activeEquipment.length > 0 && (
            <div className="hidden md:flex items-center gap-1">
              {activeEquipment.map((eId) => {
                const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
                return (
                  <span
                    key={eId}
                    className="px-1.5 py-0.5 rounded-sm text-[10px]"
                    style={{
                      background: `${eq.color}20`,
                      border: `1px solid ${eq.color}40`,
                      color: eq.color,
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {eq.icon}
                  </span>
                );
              })}
            </div>
          )}

          {/* Drill list dropdown — redesigned landscape style */}
          <div className="relative hidden md:block" ref={drillDropdownRef}>
            <button
              onClick={() => setDrillDropdownOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-all"
              style={{
                border: `1px solid ${drillDropdownOpen ? "rgba(170,255,0,0.5)" : "rgba(255,255,255,0.12)"}`,
                color: drillDropdownOpen ? "#AAFF00" : "rgba(255,255,255,0.6)",
                background: drillDropdownOpen ? "rgba(170,255,0,0.1)" : "rgba(255,255,255,0.03)",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                letterSpacing: "0.08em",
                boxShadow: drillDropdownOpen ? "0 0 12px rgba(170,255,0,0.15)" : "none",
              }}
            >
              <ListVideo size={13} />
              <span>DRILL LIBRARY</span>
              <span
                className="ml-1 px-1.5 py-0.5 rounded text-[9px] font-black"
                style={{ background: "rgba(170,255,0,0.15)", color: "#AAFF00" }}
              >
                {filteredDrills.length}
              </span>
              <motion.span
                animate={{ rotate: drillDropdownOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: "inline-flex", marginLeft: 2 }}
              >
                <ChevronRight size={11} style={{ transform: "rotate(90deg)" }} />
              </motion.span>
            </button>

            <AnimatePresence>
              {drillDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="absolute right-0 top-full mt-2 z-50 flex flex-col"
                  style={{
                    width: 460,
                    maxHeight: 520,
                    background: "rgba(8,12,18,0.98)",
                    border: "1px solid rgba(170,255,0,0.18)",
                    borderRadius: 10,
                    boxShadow: "0 16px 48px rgba(0,0,0,0.75), 0 0 0 1px rgba(170,255,0,0.05), inset 0 1px 0 rgba(255,255,255,0.04)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  {/* Header */}
                  <div
                    className="flex-shrink-0 px-4 pt-3 pb-2"
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <ListVideo size={13} style={{ color: "#AAFF00" }} />
                        <span
                          className="text-xs font-black tracking-widest uppercase"
                          style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.7)" }}
                        >
                          Drill Library
                        </span>
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded font-black"
                          style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00", fontFamily: "Barlow Condensed" }}
                        >
                          {filteredDrills.length} / {DRILLS.length}
                        </span>
                      </div>
                      <button
                        onClick={() => setDrillDropdownOpen(false)}
                        className="text-muted-foreground hover:text-white transition-colors"
                      >
                        <X size={13} />
                      </button>
                    </div>

                    {/* Search */}
                    <div className="relative mb-2.5">
                      <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.3)" }} />
                      <input
                        type="text"
                        placeholder="Search drills, categories, sports..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 text-xs bg-transparent outline-none rounded-md"
                        style={{
                          border: "1px solid rgba(255,255,255,0.1)",
                          color: "rgba(255,255,255,0.85)",
                          background: "rgba(255,255,255,0.03)",
                        }}
                        autoFocus
                      />
                    </div>

                    {/* Sport filter pills — all sports */}
                    <div className="flex gap-1 flex-wrap">
                      {ALL_SPORTS.map((sport) => {
                        const sc = SPORT_COLORS[sport];
                        const isSelected = selectedSport === sport;
                        const icons: Record<string, string> = {
                          "All Sports": "🏟️", Football: "🏈", Soccer: "⚽", Basketball: "🏀",
                          Baseball: "⚾", Tennis: "🎾", Hockey: "🏒", Lacrosse: "🥍",
                          Rugby: "🏉", "Track & Field": "🏃",
                        };
                        return (
                          <button
                            key={sport}
                            onClick={() => setSelectedSport(sport)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold transition-all"
                            style={{
                              background: isSelected ? sc + "22" : "rgba(255,255,255,0.04)",
                              color: isSelected ? sc : "rgba(255,255,255,0.4)",
                              border: `1px solid ${isSelected ? sc + "55" : "rgba(255,255,255,0.07)"}`,
                              fontFamily: "Barlow Condensed, sans-serif",
                              letterSpacing: "0.04em",
                              boxShadow: isSelected ? `0 0 8px ${sc}25` : "none",
                            }}
                          >
                            <span style={{ fontSize: "10px" }}>{icons[sport]}</span>
                            {sport === "All Sports" ? "All" : sport}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Drill cards grid */}
                  <div className="flex-1 overflow-y-auto p-3" style={{ scrollbarWidth: "thin" }}>
                    {filteredDrills.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <span style={{ fontSize: 28 }}>🔍</span>
                        <div className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>No drills match your filters</div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        {filteredDrills.map((drill) => {
                          const isActive = selectedDrill?.id === drill.id;
                          const primarySport = drill.sports[0] ?? "All Sports";
                          const sportColor = SPORT_COLORS[primarySport] ?? "#aaff00";
                          const diffColors: Record<string, string> = { Beginner: "#22C55E", Intermediate: "#F59E0B", Advanced: "#EF4444" };
                          const diffColor = diffColors[drill.difficulty] ?? "#AAFF00";
                          const icons: Record<string, string> = {
                            "All Sports": "🏟️", Football: "🏈", Soccer: "⚽", Basketball: "🏀",
                            Baseball: "⚾", Tennis: "🎾", Hockey: "🏒", Lacrosse: "🥍",
                            Rugby: "🏉", "Track & Field": "🏃",
                          };
                          return (
                            <button
                              key={drill.id}
                              onClick={() => {
                                handleSelectDrill(drill);
                                setDrillDropdownOpen(false);
                                if (autoPlayAll) { setAutoPlayAll(false); if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current); }
                              }}
                              className="text-left transition-all group rounded-lg p-3"
                              style={{
                                background: isActive
                                  ? `linear-gradient(135deg, ${drill.color}15 0%, ${drill.color}08 100%)`
                                  : "rgba(255,255,255,0.025)",
                                border: `1px solid ${isActive ? drill.color + "55" : "rgba(255,255,255,0.07)"}`,
                                borderLeft: `3px solid ${isActive ? drill.color : sportColor + "40"}`,
                                boxShadow: isActive ? `0 0 16px ${drill.color}15` : "none",
                              }}
                            >
                              {/* Drill name */}
                              <div
                                className="text-xs font-black truncate mb-1"
                                style={{
                                  fontFamily: "Barlow Condensed, sans-serif",
                                  letterSpacing: "0.06em",
                                  textTransform: "uppercase",
                                  color: isActive ? drill.color : "rgba(255,255,255,0.88)",
                                  textShadow: isActive ? `0 0 10px ${drill.color}50` : "none",
                                }}
                              >
                                {drill.shortName}
                              </div>
                              {/* Category */}
                              <div className="text-[9px] mb-2" style={{ color: "rgba(255,255,255,0.35)" }}>
                                {drill.category}
                              </div>
                              {/* Tags row */}
                              <div className="flex items-center gap-1 flex-wrap">
                                <span
                                  className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-bold"
                                  style={{
                                    background: sportColor + "18",
                                    color: sportColor,
                                    border: `1px solid ${sportColor}30`,
                                    fontFamily: "Barlow Condensed, sans-serif",
                                  }}
                                >
                                  <span style={{ fontSize: "8px" }}>{icons[primarySport]}</span>
                                  {primarySport === "All Sports" ? "Multi" : primarySport}
                                </span>
                                <span
                                  className="px-1.5 py-0.5 rounded text-[8px] font-bold"
                                  style={{
                                    background: diffColor + "18",
                                    color: diffColor,
                                    border: `1px solid ${diffColor}30`,
                                    fontFamily: "Barlow Condensed, sans-serif",
                                  }}
                                >
                                  {drill.difficulty.slice(0, 3).toUpperCase()}
                                </span>
                                <span className="flex-1" />
                                <span className="text-[8px]" style={{ color: isActive ? drill.color : "rgba(255,255,255,0.3)", fontFamily: "Barlow Condensed" }}>
                                  🔺{drill.metrics.coneCount} · {drill.metrics.directionChanges}↩
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div
                    className="flex-shrink-0 flex items-center justify-between px-4 py-2"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.3)" }}
                  >
                    <span className="text-[9px]" style={{ color: "rgba(255,255,255,0.25)", fontFamily: "Barlow Condensed" }}>
                      {filteredDrills.length} drills shown · Click to load on field
                    </span>
                    <button
                      onClick={handleToggleAutoPlay}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-bold transition-all"
                      style={{
                        background: autoPlayAll ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${autoPlayAll ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.1)"}`,
                        color: autoPlayAll ? "#AAFF00" : "rgba(255,255,255,0.4)",
                        fontFamily: "Barlow Condensed, sans-serif",
                      }}
                    >
                      <ListVideo size={10} />
                      {autoPlayAll ? "STOP AUTO-PLAY" : "AUTO-PLAY ALL"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Share link button */}
          <button
            onClick={handleCopyShareLink}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs transition-all"
            style={{
              border: `1px solid ${shareCopied ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`,
              color: shareCopied ? "#AAFF00" : "rgba(255,255,255,0.45)",
              background: shareCopied ? "rgba(170,255,0,0.08)" : "transparent",
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
            }}
            title="Copy shareable link to this drill"
          >
            {shareCopied ? <Check size={11} /> : <Copy size={11} />}
            <span className="hidden lg:inline">{shareCopied ? "Copied!" : "Share"}</span>
          </button>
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
              <div className="flex items-center gap-1 overflow-x-auto flex-1" style={{ scrollbarWidth: "none" }}>
                {DRILLS.map((drill, idx) => (
                  <div
                    key={drill.id}
                    className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] transition-all"
                    style={{
                      background: idx === autoPlayIndex ? `${drill.color}25` : idx < autoPlayIndex ? "rgba(170,255,0,0.06)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${idx === autoPlayIndex ? `${drill.color}60` : idx < autoPlayIndex ? "rgba(170,255,0,0.2)" : "rgba(255,255,255,0.06)"}`,
                      color: idx === autoPlayIndex ? drill.color : idx < autoPlayIndex ? "rgba(170,255,0,0.5)" : "rgba(255,255,255,0.25)",
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {idx < autoPlayIndex && "✓ "}
                    {idx === autoPlayIndex && <span className="mr-0.5" style={{ color: drill.color }}>▶ </span>}
                    {drill.shortName}
                  </div>
                ))}
              </div>
              <span className="text-xs text-muted-foreground flex-shrink-0">
                {autoPlayIndex + 1} / {DRILLS.length}
              </span>
            </div>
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
              {/* Sidebar header — landscape style */}
              <div
                className="flex-shrink-0 px-3 pt-3 pb-2"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
              >
                {/* Title row */}
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(170,255,0,0.12)", border: "1px solid rgba(170,255,0,0.25)" }}
                    >
                      <BookOpen size={11} style={{ color: "#AAFF00" }} />
                    </div>
                    <span
                      className="text-xs font-black tracking-widest uppercase"
                      style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(255,255,255,0.75)" }}
                    >
                      Drill Library
                    </span>
                    <span
                      className="px-1.5 py-0.5 rounded text-[9px] font-black"
                      style={{ background: "rgba(170,255,0,0.12)", color: "#AAFF00", fontFamily: "Barlow Condensed" }}
                    >
                      {filteredDrills.length}
                    </span>
                  </div>
                  <button
                    className="text-muted-foreground hover:text-white transition-colors p-1 rounded"
                    onClick={() => { setSidebarOpen(false); setMobilePanel(null); }}
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}
                  >
                    <X size={12} />
                  </button>
                </div>

                {/* Search */}
                <div className="relative mb-2.5">
                  <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.3)" }} />
                  <input
                    type="text"
                    placeholder="Search drills, sports..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-7 pr-3 py-1.5 rounded-md text-[11px] bg-transparent outline-none"
                    style={{
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.85)",
                      background: "rgba(255,255,255,0.03)",
                    }}
                  />
                </div>

                {/* Sport filter pills with icons */}
                {(() => {
                  const sicons: Record<string, string> = {
                    "All Sports": "🏟️", Football: "🏈", Soccer: "⚽", Basketball: "🏀",
                    Baseball: "⚾", Tennis: "🎾", Hockey: "🏒", Lacrosse: "🥍",
                    Rugby: "🏉", "Track & Field": "🏃",
                  };
                  return (
                    <div className="flex gap-1 flex-wrap">
                      {ALL_SPORTS.map((sport) => {
                        const sc = SPORT_COLORS[sport];
                        const isSelected = selectedSport === sport;
                        return (
                          <button
                            key={sport}
                            onClick={() => setSelectedSport(sport)}
                            className="flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-bold transition-all"
                            style={{
                              background: isSelected ? sc + "22" : "rgba(255,255,255,0.04)",
                              color: isSelected ? sc : "rgba(255,255,255,0.38)",
                              border: `1px solid ${isSelected ? sc + "55" : "rgba(255,255,255,0.07)"}`,
                              fontFamily: "Barlow Condensed, sans-serif",
                              letterSpacing: "0.04em",
                              boxShadow: isSelected ? `0 0 6px ${sc}20` : "none",
                            }}
                          >
                            <span style={{ fontSize: "9px" }}>{sicons[sport]}</span>
                            {sport === "All Sports" ? "All" : sport}
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              <div className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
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
              {/* Drill name banner */}
              {selectedDrill && (
                <div
                  className="flex-shrink-0 flex items-center justify-between px-4 py-1.5 border-b"
                  style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(10,13,18,0.9)" }}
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
                    <span className="text-xs text-muted-foreground hidden sm:block flex-shrink-0">
                      — {selectedDrill.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Equipment active indicator */}
                    {activeEquipment.length > 0 && (
                      <div className="flex items-center gap-1">
                        {activeEquipment.map((eId) => {
                          const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
                          return (
                            <span
                              key={eId}
                              className="text-[10px] px-1.5 py-0.5 rounded-sm"
                              style={{
                                background: `${eq.color}15`,
                                border: `1px solid ${eq.color}35`,
                                color: eq.color,
                                fontFamily: "Barlow Condensed, sans-serif",
                                fontWeight: 700,
                              }}
                            >
                              {eq.icon} {eq.shortName}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                      <span>{currentDrillIndex + 1}</span>
                      <ChevronRight size={10} />
                      <span>{DRILLS.length}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Landscape selector bar */}
              <div
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 border-b overflow-x-auto"
                style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(10,13,18,0.95)", scrollbarWidth: "none" }}
              >
                <span
                  className="text-[9px] flex-shrink-0 mr-1"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "rgba(255,255,255,0.3)",
                  }}
                >
                  Field:
                </span>
                {/* Auto toggle */}
                <button
                  onClick={() => setLandscapeAuto((a) => !a)}
                  className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] transition-all"
                  style={{
                    background: landscapeAuto ? "rgba(170,255,0,0.12)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${landscapeAuto ? "rgba(170,255,0,0.35)" : "rgba(255,255,255,0.1)"}`,
                    color: landscapeAuto ? "#AAFF00" : "rgba(255,255,255,0.35)",
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                  }}
                >
                  ⚡ Auto
                </button>
                {/* Manual landscape buttons */}
                {(Object.entries(LANDSCAPE_LABELS) as [LandscapeType, string][]).map(([id, label]) => {
                  const lc = LANDSCAPE_COLORS[id];
                  const isActive = landscape === id;
                  return (
                    <button
                      key={id}
                      onClick={() => { setLandscape(id); setLandscapeAuto(false); }}
                      className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-sm text-[10px] transition-all"
                      style={{
                        background: isActive ? `${lc.label}18` : "rgba(255,255,255,0.03)",
                        border: `1px solid ${isActive ? `${lc.label}50` : "rgba(255,255,255,0.07)"}`,
                        color: isActive ? lc.label : "rgba(255,255,255,0.35)",
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        boxShadow: isActive ? `0 0 8px ${lc.label}20` : "none",
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Equipment placement toolbar */}
              <EquipmentToolbar
                activeType={activeEquipType}
                onSelect={(t) => { setActiveEquipType(t); if (t) setEquipPlaceActive(true); }}
                placedCount={placedEquipment.length}
                onClearAll={() => setPlacedEquipment([])}
                enabled={equipPlaceActive}
                onToggle={() => {
                  setEquipPlaceActive((v) => {
                    if (v) { setActiveEquipType(null); }
                    return !v;
                  });
                }}
              />

              {/* Field canvas — maximized, no padding */}
              <div
                className="flex-1 relative overflow-hidden"
                style={{ background: "#060810", minHeight: 0 }}
              >
                <div className="absolute inset-0">
                  <DrillCanvas
                    key={animKey}
                    drill={selectedDrill}
                    isPlaying={isPlaying}
                    speed={speed}
                    onAnimationComplete={handleAnimComplete}
                    showPath={showPath}
                    showLabels={showLabels}
                    autoPlayMode={autoPlayAll}
                    activeEquipment={activeEquipment}
                    landscape={landscape}
                    lighting={lighting}
                  />
                </div>

                {/* Field type label — bottom left overlay */}
                <div
                  className="absolute bottom-14 left-3 z-20 flex items-center gap-1.5"
                  style={{ pointerEvents: "none" }}
                >
                  <span
                    className="px-2.5 py-1 rounded-sm text-[10px]"
                    style={{
                      background: "rgba(0,0,0,0.65)",
                      border: `1px solid ${LANDSCAPE_COLORS[landscape]?.label ?? "rgba(255,255,255,0.15)"}40`,
                      color: LANDSCAPE_COLORS[landscape]?.label ?? "rgba(255,255,255,0.5)",
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      backdropFilter: "blur(4px)",
                    }}
                  >
                    🏟 {LANDSCAPE_LABELS[landscape] ?? landscape.toUpperCase()}
                  </span>
                  {landscapeAuto && (
                    <span
                      className="px-1.5 py-1 rounded-sm text-[9px]"
                      style={{
                        background: "rgba(170,255,0,0.1)",
                        border: "1px solid rgba(170,255,0,0.25)",
                        color: "#AAFF00",
                        fontFamily: "Barlow Condensed, sans-serif",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        backdropFilter: "blur(4px)",
                      }}
                    >
                      ⚡ AUTO
                    </span>
                  )}
                </div>

                {/* Floating Day/Night + Lighting controls — top right of canvas */}
                <div
                  className="absolute top-3 right-3 z-20 flex items-center gap-2"
                  style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.7))" }}
                >
                  <LightingControl config={lighting} onChange={setLighting} />
                  <DayNightToggle isDay={isDay} onChange={handleDayNightToggle} />
                </div>

                {/* Placed equipment overlay */}
                <FieldEquipmentPlacer
                  items={placedEquipment}
                  onChange={setPlacedEquipment}
                  activeType={activeEquipType}
                  canvasW={800}
                  canvasH={520}
                  enabled={equipPlaceActive}
                />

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

              <MovementLegend />

              {/* ── Playback controls ── */}
              <div
                className="flex-shrink-0 flex items-center gap-2 px-3 py-2 border-t"
                style={{ borderColor: "rgba(170,255,0,0.1)", background: "rgba(10,13,18,0.98)" }}
              >
                <button
                  onClick={handlePrev}
                  disabled={!selectedDrill}
                  className="p-1.5 rounded-sm disabled:opacity-30 transition-all hover:bg-white/5"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
                  title="Previous drill"
                >
                  <SkipBack size={14} />
                </button>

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

                <button
                  onClick={handleReset}
                  disabled={!selectedDrill}
                  className="p-1.5 rounded-sm disabled:opacity-30 transition-all hover:bg-white/5"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
                  title="Reset"
                >
                  <RotateCcw size={14} />
                </button>

                <button
                  onClick={handleNext}
                  disabled={!selectedDrill}
                  className="p-1.5 rounded-sm disabled:opacity-30 transition-all hover:bg-white/5"
                  style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
                  title="Next drill"
                >
                  <SkipForward size={14} />
                </button>

                <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.08)" }} />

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

                {selectedDrill && (
                  <div className="ml-auto hidden lg:flex items-center gap-3 text-xs text-muted-foreground">
                    <span><span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.coneCount}</span> cones</span>
                    <span><span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.directionChanges}</span> cuts</span>
                    <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.totalDistance}</span>
                    <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.estimatedTime}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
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
                <CustomDrillBuilder cones={customCones} onConesChange={setCustomCones} />
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ── */}
        <AnimatePresence>
          {(true || mobilePanel === "right") && appMode === "library" && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 flex flex-col overflow-hidden"
              style={{
                borderLeft: "1px solid rgba(170,255,0,0.1)",
                background: "rgba(12,15,20,0.98)",
                position: mobilePanel === "right" ? "absolute" : "relative",
                right: mobilePanel === "right" ? 0 : undefined,
                zIndex: mobilePanel === "right" ? 50 : "auto",
                height: "100%",
                width: mobilePanel === "right" ? "280px" : undefined,
              }}
            >
              {/* Right panel tab bar */}
              <div
                className="flex-shrink-0 flex border-b"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}
              >
                <button
                  onClick={() => setRightPanel("details")}
                  className="flex-1 flex items-center justify-center gap-1 py-2 text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    borderBottom: `2px solid ${rightPanel === "details" ? "#AAFF00" : "transparent"}`,
                    color: rightPanel === "details" ? "#AAFF00" : "rgba(255,255,255,0.35)",
                  }}
                >
                  <BookOpen size={11} />
                  Details
                </button>
                <button
                  onClick={() => setRightPanel("equipment")}
                  className="flex-1 flex items-center justify-center gap-1 py-2 text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    borderBottom: `2px solid ${rightPanel === "equipment" ? "#F59E0B" : "transparent"}`,
                    color: rightPanel === "equipment" ? "#F59E0B" : "rgba(255,255,255,0.35)",
                  }}
                >
                  <Dumbbell size={11} />
                  Equip
                  {activeEquipment.length > 0 && (
                    <span
                      className="ml-0.5 px-1 rounded-full text-[8px]"
                      style={{ background: "#F59E0B", color: "#000", fontWeight: 800 }}
                    >
                      {activeEquipment.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setRightPanel("progression")}
                  className="flex-1 flex items-center justify-center gap-1 py-2 text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    borderBottom: `2px solid ${rightPanel === "progression" ? "#AAFF00" : "transparent"}`,
                    color: rightPanel === "progression" ? "#AAFF00" : "rgba(255,255,255,0.35)",
                  }}
                >
                  <TrendingUp size={11} />
                  Progress
                </button>
                <button
                  onClick={() => setRightPanel("video")}
                  className="flex-1 flex items-center justify-center gap-1 py-2 text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    borderBottom: `2px solid ${rightPanel === "video" ? "#8B5CF6" : "transparent"}`,
                    color: rightPanel === "video" ? "#8B5CF6" : "rgba(255,255,255,0.35)",
                  }}
                >
                  <Video size={11} />
                  AI
                </button>
                <button
                  onClick={() => setRightPanel("library")}
                  className="flex-1 flex items-center justify-center gap-1 py-2 text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    borderBottom: `2px solid ${rightPanel === "library" ? "#8B5CF6" : "transparent"}`,
                    color: rightPanel === "library" ? "#8B5CF6" : "rgba(255,255,255,0.35)",
                  }}
                >
                  <Film size={11} />
                  Videos
                </button>
                <button
                  onClick={() => setRightPanel("football")}
                  className="flex-1 flex items-center justify-center gap-1 py-2 text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    borderBottom: `2px solid ${rightPanel === "football" ? "#F97316" : "transparent"}`,
                    color: rightPanel === "football" ? "#F97316" : "rgba(255,255,255,0.35)",
                  }}
                >
                  🏈
                  <span>Pos</span>
                </button>
              </div>

              {/* Panel content */}
              <div className="flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  {rightPanel === "details" && (
                    <motion.div
                      key="details"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full"
                    >
                      <DrillStats drill={selectedDrill} />
                    </motion.div>
                  )}
                  {rightPanel === "equipment" && (
                    <motion.div
                      key="equipment"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full"
                    >
                      <EquipmentPanel
                        selectedEquipment={activeEquipment}
                        onEquipmentChange={setActiveEquipment}
                        selectedDrill={selectedDrill}
                        progressionLevel={progressionLevel}
                      />
                    </motion.div>
                  )}
                  {rightPanel === "progression" && (
                    <motion.div
                      key="progression"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full"
                    >
                      <ProgressionSystem
                        progressionLevel={progressionLevel}
                        onLevelChange={setProgressionLevel}
                        onSelectDrill={(drill) => {
                          handleSelectDrill(drill);
                          setMobilePanel(null);
                        }}
                        onEquipmentChange={setActiveEquipment}
                      />
                    </motion.div>
                  )}
                  {rightPanel === "video" && (
                    <motion.div
                      key="video"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full"
                    >
                      <VideoAnalysisStudio
                        shareUrl={shareUrl}
                        onDrillDetected={(drillName) => {
                          const match = DRILLS.find((d) =>
                            d.name.toLowerCase().includes(drillName.toLowerCase()) ||
                            drillName.toLowerCase().includes(d.shortName?.toLowerCase() ?? "")
                          );
                          if (match) {
                            handleSelectDrill(match);
                            setRightPanel("details");
                            toast.success(`Loaded: ${match.name}`);
                          } else {
                            toast.info(`Detected: ${drillName} — not in library, try Custom Builder`);
                          }
                        }}
                      />
                    </motion.div>
                  )}
                  {rightPanel === "library" && (
                    <motion.div
                      key="library"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full"
                    >
                      <VideoLibrary />
                    </motion.div>
                  )}
                  {rightPanel === "football" && (
                    <motion.div
                      key="football"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full overflow-hidden"
                    >
                      <PositionDrillsToolbox
                        onDrillSelect={(drill: PositionDrill, position: FootballPosition) => {
                          // Auto-switch to football field
                          setLandscape("football");
                          setLandscapeAuto(false);
                          // Switch to library mode
                          setAppMode("library");
                          // Try to find matching drill in main library
                          const match = DRILLS.find(d =>
                            d.name.toLowerCase().includes(drill.name.toLowerCase().split(" ")[0]) ||
                            drill.name.toLowerCase().includes(d.shortName?.toLowerCase() ?? "")
                          );
                          if (match) {
                            handleSelectDrill(match);
                            setRightPanel("details");
                            toast.success(`Loaded: ${match.name} (${position.name})`);
                          } else {
                            toast.info(`${drill.name} — ${position.name} drill. Set up ${drill.coneCount} cones on the field!`);
                          }
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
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
