// ============================================================
// DrillCard — Compact drill listing for the sidebar library
// ============================================================

import { motion } from "framer-motion";
import type { Drill } from "@/lib/drillData";
import { SPORT_COLORS } from "@/lib/drillData";

interface DrillCardProps {
  drill: Drill;
  isActive: boolean;
  onClick: () => void;
}

const DIFFICULTY_COLORS = {
  Beginner: "#22C55E",
  Intermediate: "#F59E0B",
  Advanced: "#EF4444",
};

export default function DrillCard({ drill, isActive, onClick }: DrillCardProps) {
  return (
    <motion.button
      onClick={onClick}
      className={`drill-card w-full text-left p-3 rounded-sm transition-all ${
        isActive ? "active" : ""
      }`}
      whileHover={{ x: 2 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          {/* Drill name */}
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: drill.color, boxShadow: `0 0 6px ${drill.color}80` }}
            />
            <h4
              className="text-sm font-bold truncate"
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                color: isActive ? "#AAFF00" : "rgba(255,255,255,0.9)",
              }}
            >
              {drill.shortName}
            </h4>
          </div>

          {/* Category */}
          <p className="text-xs text-muted-foreground truncate mb-2">{drill.category}</p>

          {/* Tags row */}
          <div className="flex items-center gap-1 flex-wrap">
            {/* Difficulty */}
            <span
              className="sport-tag"
              style={{
                backgroundColor: `${DIFFICULTY_COLORS[drill.difficulty]}20`,
                color: DIFFICULTY_COLORS[drill.difficulty],
                border: `1px solid ${DIFFICULTY_COLORS[drill.difficulty]}40`,
              }}
            >
              {drill.difficulty}
            </span>

            {/* Primary sport */}
            {drill.sports.slice(0, 2).map((sport) => (
              <span
                key={sport}
                className="sport-tag"
                style={{
                  backgroundColor: `${SPORT_COLORS[sport]}15`,
                  color: SPORT_COLORS[sport],
                  border: `1px solid ${SPORT_COLORS[sport]}30`,
                }}
              >
                {sport}
              </span>
            ))}
            {drill.sports.length > 2 && (
              <span className="sport-tag" style={{ color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.1)" }}>
                +{drill.sports.length - 2}
              </span>
            )}
          </div>
        </div>

        {/* Metrics */}
        <div className="text-right flex-shrink-0">
          <div className="text-xs font-mono" style={{ color: drill.color }}>
            {drill.metrics.coneCount}🔺
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {drill.metrics.directionChanges} cuts
          </div>
        </div>
      </div>
    </motion.button>
  );
}
