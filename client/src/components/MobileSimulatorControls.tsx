import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Pause, SkipBack, SkipForward, ChevronUp, ChevronDown,
  Gauge, ListVideo, RotateCcw
} from "lucide-react";
import type { Drill } from "@/lib/drillData";

interface MobileSimulatorControlsProps {
  isPlaying: boolean;
  speed: number;
  selectedDrill: Drill | null;
  drillCount: number;
  onPlayPause: () => void;
  onSpeedChange: (s: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onOpenDrillList: () => void;
}

const SPEED_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

export default function MobileSimulatorControls({
  isPlaying,
  speed,
  selectedDrill,
  drillCount,
  onPlayPause,
  onSpeedChange,
  onPrev,
  onNext,
  onReset,
  onOpenDrillList,
}: MobileSimulatorControlsProps) {
  const [expanded, setExpanded] = useState(false);

  const speedIdx = SPEED_STEPS.indexOf(speed);
  const canSpeedUp = speedIdx < SPEED_STEPS.length - 1;
  const canSlowDown = speedIdx > 0;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden"
      style={{ background: "rgba(8,12,16,0.97)", borderTop: "1px solid rgba(170,255,0,0.18)" }}
    >
      {/* Expand/collapse handle */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-center py-1 gap-1"
        style={{ color: "rgba(170,255,0,0.5)" }}
      >
        {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        <span className="text-[10px] uppercase tracking-widest font-bold">
          {expanded ? "Hide Controls" : "Controls"}
        </span>
      </button>

      {/* Primary controls — always visible */}
      <div className="flex items-center justify-between px-4 pb-3 gap-2">
        {/* Drill name */}
        <button
          onClick={onOpenDrillList}
          className="flex-1 text-left truncate"
        >
          <p className="text-[10px] text-gray-500 uppercase tracking-wider">Drill</p>
          <p
            className="text-sm font-bold truncate"
            style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(170,255,0,0.9)" }}
          >
            {selectedDrill?.name ?? "Select a Drill"}
          </p>
        </button>

        {/* Playback controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={onPrev}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-white/10 hover:border-white/30 transition-all"
          >
            <SkipBack size={15} className="text-gray-300" />
          </button>

          <button
            onClick={onPlayPause}
            className="w-11 h-11 rounded-full flex items-center justify-center transition-all"
            style={{
              background: isPlaying ? "rgba(170,255,0,0.15)" : "rgba(170,255,0,0.9)",
              border: "1px solid rgba(170,255,0,0.5)",
            }}
          >
            {isPlaying
              ? <Pause size={18} className="text-white" />
              : <Play size={18} className="text-black ml-0.5" />
            }
          </button>

          <button
            onClick={onNext}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-white/10 hover:border-white/30 transition-all"
          >
            <SkipForward size={15} className="text-gray-300" />
          </button>
        </div>

        {/* Speed badge */}
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[9px] text-gray-500 uppercase tracking-wider">Speed</span>
          <div className="flex items-center gap-1">
            <button
              disabled={!canSlowDown}
              onClick={() => canSlowDown && onSpeedChange(SPEED_STEPS[speedIdx - 1])}
              className="w-6 h-6 rounded flex items-center justify-center border border-white/10 disabled:opacity-30 transition-all"
            >
              <span className="text-xs text-gray-300">-</span>
            </button>
            <span
              className="text-sm font-black w-10 text-center"
              style={{ fontFamily: "Barlow Condensed, sans-serif", color: "rgba(170,255,0,0.9)" }}
            >
              {speed}x
            </span>
            <button
              disabled={!canSpeedUp}
              onClick={() => canSpeedUp && onSpeedChange(SPEED_STEPS[speedIdx + 1])}
              className="w-6 h-6 rounded flex items-center justify-center border border-white/10 disabled:opacity-30 transition-all"
            >
              <span className="text-xs text-gray-300">+</span>
            </button>
          </div>
        </div>
      </div>

      {/* Expanded panel — extra controls */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="expanded"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 grid grid-cols-3 gap-2">
              <button
                onClick={onReset}
                className="flex flex-col items-center gap-1 py-2 rounded-lg border border-white/10 hover:border-white/25 transition-all"
              >
                <RotateCcw size={16} className="text-gray-400" />
                <span className="text-[10px] text-gray-400">Reset</span>
              </button>

              <button
                onClick={onOpenDrillList}
                className="flex flex-col items-center gap-1 py-2 rounded-lg border border-white/10 hover:border-white/25 transition-all"
              >
                <ListVideo size={16} className="text-gray-400" />
                <span className="text-[10px] text-gray-400">Drills ({drillCount})</span>
              </button>

              <div className="flex flex-col items-center gap-1 py-2 rounded-lg border border-white/10">
                <Gauge size={16} style={{ color: "rgba(170,255,0,0.6)" }} />
                <span className="text-[10px]" style={{ color: "rgba(170,255,0,0.6)" }}>
                  {speed}x Speed
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
