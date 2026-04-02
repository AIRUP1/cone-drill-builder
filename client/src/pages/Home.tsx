// ============================================================
// Home — Cone Drill Builder Simulator
// Full-screen landscape field canvas with floating top nav
// All panels (Drills, Equipment, Progression, Environment,
// Videos) accessible via dropdown menus over the canvas
// ============================================================

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, RotateCcw, Eye, EyeOff, Tag, Zap,
  Layers, X, Search, Gauge, BookOpen, Hammer,
  SkipForward, SkipBack, ListVideo, ChevronRight,
  Dumbbell, TrendingUp, Copy, Check, Video, Film,
  ChevronDown, Sun, Moon, Settings, Share2
} from "lucide-react";
import { useLocation } from "wouter";
import DrillCanvas from "@/components/DrillCanvas";
import DrillCard from "@/components/DrillCard";
import DrillStats from "@/components/DrillStats";
import CustomDrillBuilder from "@/components/CustomDrillBuilder";
import MovementLegend from "@/components/MovementLegend";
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
import LightingControl, { LIGHTING_PRESETS, type LightingConfig } from "@/components/LightingControl";
import DayNightToggle from "@/components/DayNightToggle";
import { encodeShareState, decodeShareState, hasShareParams, clearShareParams } from "@/lib/shareLink";
import { toast } from "sonner";

type AppMode = "library" | "custom";
type DropdownPanel = "drills" | "equipment" | "progression" | "environment" | "videos" | "ai" | null;

const AUTO_PLAY_DELAY = 1800;

// ── Dropdown wrapper ──────────────────────────────────────────
function NavDropdown({
  label,
  icon,
  accentColor,
  badge,
  isOpen,
  onToggle,
  onClose,
  width = 320,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  accentColor: string;
  badge?: string | number;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  width?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    if (isOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onClose]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={onToggle}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
        style={{
          fontFamily: "Barlow Condensed, sans-serif",
          fontWeight: 700,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
          background: isOpen ? `${accentColor}20` : "rgba(255,255,255,0.06)",
          border: `1px solid ${isOpen ? `${accentColor}50` : "rgba(255,255,255,0.1)"}`,
          color: isOpen ? accentColor : "rgba(255,255,255,0.65)",
          boxShadow: isOpen ? `0 0 12px ${accentColor}25` : "none",
        }}
      >
        {icon}
        <span className="hidden sm:inline">{label}</span>
        {badge !== undefined && (
          <span
            className="px-1.5 rounded-full text-[9px]"
            style={{ background: accentColor, color: "#000", fontWeight: 800 }}
          >
            {badge}
          </span>
        )}
        <ChevronDown
          size={11}
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
            opacity: 0.6,
          }}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute top-full mt-2 left-0 rounded-xl overflow-hidden z-50"
            style={{
              width,
              background: "rgba(10,13,20,0.97)",
              border: `1px solid ${accentColor}30`,
              boxShadow: `0 16px 48px rgba(0,0,0,0.7), 0 0 24px ${accentColor}15`,
              backdropFilter: "blur(16px)",
              maxHeight: "80vh",
              overflowY: "auto",
            }}
          >
            {/* Dropdown header */}
            <div
              className="flex items-center justify-between px-4 py-2.5 border-b"
              style={{ borderColor: `${accentColor}20`, background: `${accentColor}08` }}
            >
              <span
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 800,
                  fontSize: 13,
                  color: accentColor,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                {label}
              </span>
              <button onClick={onClose} style={{ color: "rgba(255,255,255,0.3)" }}>
                <X size={14} />
              </button>
            </div>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Simulator ────────────────────────────────────────────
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

  // Active dropdown
  const [openDropdown, setOpenDropdown] = useState<DropdownPanel>(null);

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

  // Share link
  const [shareUrl, setShareUrl] = useState<string>("");
  const [shareCopied, setShareCopied] = useState(false);

  // Lighting
  const [lighting, setLighting] = useState<LightingConfig>(LIGHTING_PRESETS.night);
  const isDay = lighting.mode === "day";
  const handleDayNightToggle = (toDay: boolean) => {
    setLighting(toDay ? LIGHTING_PRESETS.day : LIGHTING_PRESETS.night);
  };

  const activeCardRef = useRef<HTMLDivElement>(null);

  // Toggle dropdown (close others)
  const toggleDropdown = (panel: DropdownPanel) => {
    setOpenDropdown((prev) => (prev === panel ? null : panel));
  };
  const closeDropdown = () => setOpenDropdown(null);

  // Restore from share URL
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

  // Keep share URL in sync
  useEffect(() => {
    const url = encodeShareState({ drillId: selectedDrill?.id, landscape, equipment: activeEquipment, speed, showPath, showLabels });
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

  // Auto-switch landscape
  useEffect(() => {
    if (landscapeAuto && selectedDrill) {
      const primarySport = selectedDrill.sports[0] ?? "All Sports";
      const auto = SPORT_TO_LANDSCAPE[primarySport as Sport] ?? "turf";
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
    return () => { if (autoPlayTimeoutRef.current) clearTimeout(autoPlayTimeoutRef.current); };
  }, []);

  useEffect(() => {
    if (activeCardRef.current) {
      activeCardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedDrill?.id]);

  // ── RENDER ────────────────────────────────────────────────
  return (
    <div
      className="h-screen w-screen overflow-hidden relative"
      style={{ background: "#050810" }}
    >
      {/* ═══════════════════════════════════════════════════
          FULL-SCREEN FIELD CANVAS (primary feature)
      ═══════════════════════════════════════════════════ */}
      <div className="absolute inset-0">
        {appMode === "library" ? (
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
        ) : (
          <div className="absolute inset-0" style={{ background: "#0a0d12" }}>
            <CustomDrillBuilder cones={customCones} onConesChange={setCustomCones} />
          </div>
        )}

        {/* Equipment placement overlay */}
        <FieldEquipmentPlacer
          items={placedEquipment}
          onChange={setPlacedEquipment}
          activeType={activeEquipType}
          canvasW={window.innerWidth}
          canvasH={window.innerHeight}
          enabled={equipPlaceActive}
        />
      </div>

      {/* ═══════════════════════════════════════════════════
          FLOATING TOP NAV BAR
      ═══════════════════════════════════════════════════ */}
      <div
        className="absolute top-0 left-0 right-0 z-40 flex items-center gap-2 px-4 py-2"
        style={{
          background: "linear-gradient(180deg, rgba(5,8,16,0.95) 0%, rgba(5,8,16,0.75) 100%)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(170,255,0,0.1)",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 mr-2 flex-shrink-0"
          title="Back to Home"
        >
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(170,255,0,0.12)", border: "1px solid rgba(170,255,0,0.3)" }}
          >
            <span style={{ fontSize: 14 }}>🔺</span>
          </div>
          <div className="hidden md:block">
            <div
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                fontSize: 14,
                color: "#AAFF00",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                lineHeight: 1,
              }}
            >
              Cone Drill Builder
            </div>
            <div style={{ fontSize: 9, color: "rgba(170,255,0,0.45)", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              COD Simulator
            </div>
          </div>
        </button>

        <div className="w-px h-6 mx-1 flex-shrink-0" style={{ background: "rgba(255,255,255,0.1)" }} />

        {/* ── DRILLS DROPDOWN ── */}
        <NavDropdown
          label="Drills"
          icon={<BookOpen size={13} />}
          accentColor="#AAFF00"
          badge={filteredDrills.length}
          isOpen={openDropdown === "drills"}
          onToggle={() => toggleDropdown("drills")}
          onClose={closeDropdown}
          width={300}
        >
          <div className="p-3 space-y-2">
            {/* Search */}
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: "rgba(255,255,255,0.35)" }} />
              <input
                type="text"
                placeholder="Search drills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-7 pr-3 py-1.5 rounded-lg text-xs bg-transparent outline-none"
                style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.8)" }}
              />
            </div>
            {/* Sport filters */}
            <div className="flex gap-1 flex-wrap">
              {ALL_SPORTS.map((sport) => (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className="px-2 py-0.5 rounded-md text-[10px] transition-all"
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontWeight: 700,
                    backgroundColor: selectedSport === sport ? `${SPORT_COLORS[sport]}25` : "rgba(255,255,255,0.04)",
                    color: selectedSport === sport ? SPORT_COLORS[sport] : "rgba(255,255,255,0.35)",
                    border: `1px solid ${selectedSport === sport ? `${SPORT_COLORS[sport]}50` : "rgba(255,255,255,0.08)"}`,
                  }}
                >
                  {sport === "All Sports" ? "All" : sport}
                </button>
              ))}
            </div>
          </div>
          {/* Drill list */}
          <div className="max-h-72 overflow-y-auto px-2 pb-2 space-y-1">
            {filteredDrills.length === 0 ? (
              <div className="text-center py-6 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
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
                        closeDropdown();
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
        </NavDropdown>

        {/* ── EQUIPMENT DROPDOWN ── */}
        <NavDropdown
          label="Equipment"
          icon={<Dumbbell size={13} />}
          accentColor="#F59E0B"
          badge={activeEquipment.length > 0 ? activeEquipment.length : undefined}
          isOpen={openDropdown === "equipment"}
          onToggle={() => toggleDropdown("equipment")}
          onClose={closeDropdown}
          width={300}
        >
          <div className="p-2">
            <EquipmentPanel
              selectedEquipment={activeEquipment}
              onEquipmentChange={setActiveEquipment}
              selectedDrill={selectedDrill}
              progressionLevel={progressionLevel}
            />
          </div>
          {/* Field placement toolbar */}
          <div className="px-3 pb-3 border-t" style={{ borderColor: "rgba(245,158,11,0.15)" }}>
            <div className="pt-2">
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
            </div>
          </div>
        </NavDropdown>

        {/* ── PROGRESSION DROPDOWN ── */}
        <NavDropdown
          label="Progression"
          icon={<TrendingUp size={13} />}
          accentColor="#A855F7"
          isOpen={openDropdown === "progression"}
          onToggle={() => toggleDropdown("progression")}
          onClose={closeDropdown}
          width={340}
        >
          <div className="p-2">
            <ProgressionSystem
              progressionLevel={progressionLevel}
              onLevelChange={setProgressionLevel}
              onSelectDrill={(drill) => {
                handleSelectDrill(drill);
                closeDropdown();
              }}
              onEquipmentChange={setActiveEquipment}
            />
          </div>
        </NavDropdown>

        {/* ── ENVIRONMENT DROPDOWN ── */}
        <NavDropdown
          label="Environment"
          icon={isDay ? <Sun size={13} /> : <Moon size={13} />}
          accentColor="#06B6D4"
          isOpen={openDropdown === "environment"}
          onToggle={() => toggleDropdown("environment")}
          onClose={closeDropdown}
          width={320}
        >
          <div className="p-4 space-y-4">
            {/* Day/Night toggle */}
            <div className="flex items-center justify-between">
              <span style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                Lighting Mode
              </span>
              <DayNightToggle isDay={isDay} onChange={handleDayNightToggle} />
            </div>
            {/* Fine-tune lighting */}
            <LightingControl config={lighting} onChange={setLighting} />
            {/* Field surface */}
            <div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
                Field Surface
              </div>
              <div className="flex items-center gap-1.5 mb-2">
                <button
                  onClick={() => setLandscapeAuto((a) => !a)}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] transition-all"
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
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.entries(LANDSCAPE_LABELS) as [LandscapeType, string][]).map(([id, label]) => {
                  const lc = LANDSCAPE_COLORS[id];
                  const isActive = landscape === id;
                  return (
                    <button
                      key={id}
                      onClick={() => { setLandscape(id); setLandscapeAuto(false); }}
                      className="px-2 py-1 rounded-lg text-[10px] transition-all"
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
            </div>
          </div>
        </NavDropdown>

        {/* ── VIDEOS DROPDOWN ── */}
        <NavDropdown
          label="Videos"
          icon={<Film size={13} />}
          accentColor="#8B5CF6"
          isOpen={openDropdown === "videos"}
          onToggle={() => toggleDropdown("videos")}
          onClose={closeDropdown}
          width={360}
        >
          <div className="p-2">
            <VideoLibrary />
          </div>
        </NavDropdown>

        {/* ── AI ANALYSIS DROPDOWN ── */}
        <NavDropdown
          label="AI"
          icon={<Video size={13} />}
          accentColor="#EC4899"
          isOpen={openDropdown === "ai"}
          onToggle={() => toggleDropdown("ai")}
          onClose={closeDropdown}
          width={360}
        >
          <div className="p-2">
            <VideoAnalysisStudio
              shareUrl={shareUrl}
              onDrillDetected={(drillName) => {
                const match = DRILLS.find((d) =>
                  d.name.toLowerCase().includes(drillName.toLowerCase()) ||
                  drillName.toLowerCase().includes(d.shortName?.toLowerCase() ?? "")
                );
                if (match) {
                  handleSelectDrill(match);
                  closeDropdown();
                  toast.success(`Loaded: ${match.name}`);
                } else {
                  toast.info(`Detected: ${drillName} — try Custom Builder`);
                }
              }}
            />
          </div>
        </NavDropdown>

        {/* ── RIGHT SIDE CONTROLS ── */}
        <div className="ml-auto flex items-center gap-2">
          {/* Mode toggle */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => { setAppMode("library"); setIsPlaying(false); setAutoPlayAll(false); setAnimKey((k) => k + 1); }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                background: appMode === "library" ? "rgba(170,255,0,0.12)" : "transparent",
                border: `1px solid ${appMode === "library" ? "rgba(170,255,0,0.35)" : "rgba(255,255,255,0.08)"}`,
                color: appMode === "library" ? "#AAFF00" : "rgba(255,255,255,0.4)",
              }}
            >
              <BookOpen size={11} />
              <span className="hidden lg:inline">Library</span>
            </button>
            <button
              onClick={() => { setAppMode("custom"); setIsPlaying(false); setAutoPlayAll(false); setAnimKey((k) => k + 1); }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                background: appMode === "custom" ? "rgba(249,115,22,0.12)" : "transparent",
                border: `1px solid ${appMode === "custom" ? "rgba(249,115,22,0.35)" : "rgba(255,255,255,0.08)"}`,
                color: appMode === "custom" ? "#F97316" : "rgba(255,255,255,0.4)",
              }}
            >
              <Hammer size={11} />
              <span className="hidden lg:inline">Builder</span>
            </button>
          </div>

          <div className="w-px h-5" style={{ background: "rgba(255,255,255,0.1)" }} />

          {/* Path toggle */}
          <button
            onClick={() => setShowPath((p) => !p)}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs transition-all"
            style={{
              border: `1px solid ${showPath ? "rgba(170,255,0,0.3)" : "rgba(255,255,255,0.1)"}`,
              color: showPath ? "#AAFF00" : "rgba(255,255,255,0.35)",
              background: showPath ? "rgba(170,255,0,0.06)" : "transparent",
            }}
            title="Toggle path"
          >
            {showPath ? <Eye size={12} /> : <EyeOff size={12} />}
          </button>

          {/* Labels toggle */}
          <button
            onClick={() => setShowLabels((l) => !l)}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs transition-all"
            style={{
              border: `1px solid ${showLabels ? "rgba(170,255,0,0.3)" : "rgba(255,255,255,0.1)"}`,
              color: showLabels ? "#AAFF00" : "rgba(255,255,255,0.35)",
              background: showLabels ? "rgba(170,255,0,0.06)" : "transparent",
            }}
            title="Toggle labels"
          >
            <Tag size={12} />
          </button>

          {/* Share */}
          <button
            onClick={handleCopyShareLink}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs transition-all"
            style={{
              border: `1px solid ${shareCopied ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.12)"}`,
              color: shareCopied ? "#AAFF00" : "rgba(255,255,255,0.45)",
              background: shareCopied ? "rgba(170,255,0,0.08)" : "transparent",
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
            }}
            title="Copy share link"
          >
            {shareCopied ? <Check size={12} /> : <Share2 size={12} />}
            <span className="hidden lg:inline ml-1">{shareCopied ? "Copied!" : "Share"}</span>
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          FLOATING DRILL INFO BANNER (above playback bar)
      ═══════════════════════════════════════════════════ */}
      {selectedDrill && appMode === "library" && (
        <div
          className="absolute left-4 right-4 z-30 flex items-center gap-3"
          style={{ top: 60 }}
        >
          <motion.div
            key={selectedDrill.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
            style={{
              background: "rgba(5,8,16,0.82)",
              border: `1px solid ${selectedDrill.color}35`,
              backdropFilter: "blur(8px)",
              boxShadow: `0 4px 16px rgba(0,0,0,0.5), 0 0 12px ${selectedDrill.color}15`,
            }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: selectedDrill.color, boxShadow: `0 0 6px ${selectedDrill.color}` }}
            />
            <span
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 800,
                fontSize: 14,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: selectedDrill.color,
              }}
            >
              {selectedDrill.name}
            </span>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>— {selectedDrill.category}</span>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.25)" }}>
              {currentDrillIndex + 1}/{DRILLS.length}
            </span>
          </motion.div>

          {/* Active equipment badges */}
          {activeEquipment.map((eId) => {
            const eq = EQUIPMENT_CATALOG.find((e) => e.id === eId)!;
            return (
              <span
                key={eId}
                className="px-2 py-1 rounded-lg text-[10px]"
                style={{
                  background: `${eq.color}15`,
                  border: `1px solid ${eq.color}35`,
                  color: eq.color,
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 700,
                  backdropFilter: "blur(8px)",
                }}
              >
                {eq.icon} {eq.shortName}
              </span>
            );
          })}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          AUTO-PLAY PROGRESS STRIP
      ═══════════════════════════════════════════════════ */}
      <AnimatePresence>
        {autoPlayAll && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute left-4 right-4 z-30 rounded-xl overflow-hidden"
            style={{
              top: 96,
              background: "rgba(5,8,16,0.9)",
              border: "1px solid rgba(170,255,0,0.2)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center gap-3 px-4 py-2">
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400" />
              </span>
              <span style={{ fontFamily: "Barlow Condensed, sans-serif", fontWeight: 700, fontSize: 11, color: "#AAFF00", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                Simulating All Drills
              </span>
              <div className="flex items-center gap-1 overflow-x-auto flex-1" style={{ scrollbarWidth: "none" }}>
                {DRILLS.map((drill, idx) => (
                  <div
                    key={drill.id}
                    className="flex-shrink-0 px-1.5 py-0.5 rounded-md text-[9px] transition-all"
                    style={{
                      background: idx === autoPlayIndex ? `${drill.color}25` : idx < autoPlayIndex ? "rgba(170,255,0,0.06)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${idx === autoPlayIndex ? `${drill.color}60` : idx < autoPlayIndex ? "rgba(170,255,0,0.2)" : "rgba(255,255,255,0.06)"}`,
                      color: idx === autoPlayIndex ? drill.color : idx < autoPlayIndex ? "rgba(170,255,0,0.5)" : "rgba(255,255,255,0.25)",
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {idx < autoPlayIndex && "✓ "}{idx === autoPlayIndex && "▶ "}{drill.shortName}
                  </div>
                ))}
              </div>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", flexShrink: 0 }}>
                {autoPlayIndex + 1}/{DRILLS.length}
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

      {/* ═══════════════════════════════════════════════════
          FLOATING DRILL DETAILS PANEL (right side)
      ═══════════════════════════════════════════════════ */}
      {selectedDrill && appMode === "library" && (
        <div
          className="absolute right-4 z-30"
          style={{
            top: 64,
            bottom: 80,
            width: 260,
            overflowY: "auto",
            scrollbarWidth: "none",
          }}
        >
          <motion.div
            key={selectedDrill.id + "-stats"}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-xl overflow-hidden"
            style={{
              background: "rgba(5,8,16,0.88)",
              border: `1px solid ${selectedDrill.color}25`,
              backdropFilter: "blur(12px)",
              boxShadow: `0 8px 32px rgba(0,0,0,0.6), 0 0 16px ${selectedDrill.color}10`,
            }}
          >
            <DrillStats drill={selectedDrill} />
          </motion.div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          FLOATING MOVEMENT LEGEND (bottom-left)
      ═══════════════════════════════════════════════════ */}
      <div
        className="absolute left-4 z-30"
        style={{ bottom: 80 }}
      >
        <div
          className="rounded-xl overflow-hidden"
          style={{
            background: "rgba(5,8,16,0.82)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(8px)",
          }}
        >
          <MovementLegend />
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════
          FLOATING DAY/NIGHT TOGGLE (canvas top-right corner)
      ═══════════════════════════════════════════════════ */}
      <div
        className="absolute z-30"
        style={{
          top: 56,
          right: 280,
          filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.7))",
        }}
      >
        <DayNightToggle isDay={isDay} onChange={handleDayNightToggle} />
      </div>

      {/* ═══════════════════════════════════════════════════
          FLOATING PLAYBACK CONTROLS (bottom center)
      ═══════════════════════════════════════════════════ */}
      <div
        className="absolute left-1/2 z-40 -translate-x-1/2"
        style={{ bottom: 16 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl"
          style={{
            background: "rgba(5,8,16,0.92)",
            border: "1px solid rgba(170,255,0,0.15)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.7), 0 0 20px rgba(170,255,0,0.08)",
          }}
        >
          <button
            onClick={handlePrev}
            disabled={!selectedDrill}
            className="p-1.5 rounded-lg disabled:opacity-30 transition-all hover:bg-white/5"
            style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
          >
            <SkipBack size={14} />
          </button>

          <motion.button
            onClick={handlePlay}
            disabled={!selectedDrill || autoPlayAll}
            className="flex items-center gap-2 px-5 py-1.5 rounded-xl text-sm font-bold disabled:opacity-40 transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: isPlaying && !autoPlayAll ? "rgba(249,115,22,0.2)" : "rgba(170,255,0,0.15)",
              border: `1px solid ${isPlaying && !autoPlayAll ? "rgba(249,115,22,0.5)" : "rgba(170,255,0,0.4)"}`,
              color: isPlaying && !autoPlayAll ? "#F97316" : "#AAFF00",
              boxShadow: isPlaying && !autoPlayAll ? "0 0 16px rgba(249,115,22,0.25)" : "0 0 16px rgba(170,255,0,0.2)",
            }}
            whileTap={{ scale: 0.95 }}
          >
            {isPlaying && !autoPlayAll ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying && !autoPlayAll ? "Pause" : "Play"}
          </motion.button>

          <button
            onClick={handleReset}
            disabled={!selectedDrill}
            className="p-1.5 rounded-lg disabled:opacity-30 transition-all hover:bg-white/5"
            style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
          >
            <RotateCcw size={14} />
          </button>

          <button
            onClick={handleNext}
            disabled={!selectedDrill}
            className="p-1.5 rounded-lg disabled:opacity-30 transition-all hover:bg-white/5"
            style={{ border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.5)" }}
          >
            <SkipForward size={14} />
          </button>

          <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.1)" }} />

          <motion.button
            onClick={handleToggleAutoPlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs transition-all"
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              background: autoPlayAll ? "rgba(168,85,247,0.2)" : "rgba(168,85,247,0.08)",
              border: `1px solid ${autoPlayAll ? "rgba(168,85,247,0.6)" : "rgba(168,85,247,0.25)"}`,
              color: autoPlayAll ? "#C084FC" : "rgba(168,85,247,0.7)",
              boxShadow: autoPlayAll ? "0 0 12px rgba(168,85,247,0.3)" : "none",
            }}
            whileTap={{ scale: 0.95 }}
          >
            <ListVideo size={13} />
            {autoPlayAll ? "Stop All" : "Simulate All"}
          </motion.button>

          <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.1)" }} />

          {/* Speed */}
          <div className="flex items-center gap-1">
            <Gauge size={11} style={{ color: "rgba(255,255,255,0.3)" }} />
            {[0.5, 1, 1.5, 2].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className="px-1.5 py-0.5 rounded-lg text-[11px] transition-all"
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontWeight: 700,
                  background: speed === s ? "rgba(170,255,0,0.15)" : "transparent",
                  border: `1px solid ${speed === s ? "rgba(170,255,0,0.4)" : "rgba(255,255,255,0.08)"}`,
                  color: speed === s ? "#AAFF00" : "rgba(255,255,255,0.35)",
                }}
              >
                {s}×
              </button>
            ))}
          </div>

          {selectedDrill && (
            <>
              <div className="w-px h-5 mx-1" style={{ background: "rgba(255,255,255,0.1)" }} />
              <div className="flex items-center gap-2 text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                <span><span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.coneCount}</span> cones</span>
                <span><span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.directionChanges}</span> cuts</span>
                <span style={{ color: selectedDrill.color }}>{selectedDrill.metrics.estimatedTime}</span>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
