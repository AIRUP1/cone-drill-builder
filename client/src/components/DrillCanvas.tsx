// ============================================================
// DrillCanvas — SVG-based field canvas with animated athlete
// Design: Dark field with neon lime path and orange cones
// ============================================================

import { useEffect, useRef, useState, useCallback } from "react";
import type { Drill, ConePosition } from "@/lib/drillData";
import { MOVEMENT_COLORS } from "@/lib/drillData";

interface DrillCanvasProps {
  drill: Drill | null;
  isPlaying: boolean;
  speed: number; // 0.5 = slow, 1 = normal, 2 = fast
  onAnimationComplete?: () => void;
  showPath: boolean;
  showLabels: boolean;
  customCones?: ConePosition[];
}

interface AthleteState {
  x: number;
  y: number;
  segmentIndex: number;
  progress: number; // 0–1 within current segment
}

const CANVAS_W = 800;
const CANVAS_H = 520;

function pct(val: number, total: number) {
  return (val / 100) * total;
}

export default function DrillCanvas({
  drill,
  isPlaying,
  speed,
  onAnimationComplete,
  showPath,
  showLabels,
  customCones = [],
}: DrillCanvasProps) {
  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const [athlete, setAthlete] = useState<AthleteState>({ x: 50, y: 50, segmentIndex: 0, progress: 0 });
  const [completedSegments, setCompletedSegments] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [trailPoints, setTrailPoints] = useState<{ x: number; y: number }[]>([]);

  const cones = drill ? drill.cones : customCones;

  // Get cone by id
  const getCone = useCallback(
    (id: string) => cones.find((c) => c.id === id),
    [cones]
  );

  // Reset animation
  const reset = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    startTimeRef.current = null;
    setCompletedSegments([]);
    setIsComplete(false);
    setTrailPoints([]);
    if (drill && drill.path.length > 0) {
      const startCone = getCone(drill.path[0].from);
      if (startCone) {
        setAthlete({ x: startCone.x, y: startCone.y, segmentIndex: 0, progress: 0 });
      }
    }
  }, [drill, getCone]);

  useEffect(() => {
    reset();
  }, [drill, reset]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying || !drill || drill.path.length === 0) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    const SEGMENT_DURATION = 1200 / speed; // ms per segment
    startTimeRef.current = null; // reset on each play

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;

      const totalSegments = drill.path.length;
      const totalDuration = totalSegments * SEGMENT_DURATION;

      if (elapsed >= totalDuration) {
        // Animation complete
        const lastSeg = drill.path[totalSegments - 1];
        const lastCone = getCone(lastSeg.to);
        if (lastCone) {
          setAthlete({ x: lastCone.x, y: lastCone.y, segmentIndex: totalSegments - 1, progress: 1 });
        }
        setCompletedSegments(Array.from({ length: totalSegments }, (_, i) => i));
        setIsComplete(true);
        onAnimationComplete?.();
        return;
      }

      const currentSegIndex = Math.floor(elapsed / SEGMENT_DURATION);
      const segProgress = (elapsed % SEGMENT_DURATION) / SEGMENT_DURATION;

      const seg = drill.path[currentSegIndex];
      if (!seg) return;

      const fromCone = getCone(seg.from);
      const toCone = getCone(seg.to);

      if (fromCone && toCone) {
        // Easing function
        const eased = easeInOut(segProgress);
        const x = fromCone.x + (toCone.x - fromCone.x) * eased;
        const y = fromCone.y + (toCone.y - fromCone.y) * eased;

        setAthlete({ x, y, segmentIndex: currentSegIndex, progress: segProgress });
        setTrailPoints((prev) => {
          const newPt = { x, y };
          const updated = [...prev, newPt];
          return updated.slice(-60); // keep last 60 trail points
        });

        // Mark completed segments
        setCompletedSegments(Array.from({ length: currentSegIndex }, (_, i) => i));
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isPlaying, drill, speed, getCone, onAnimationComplete]);

  // Easing
  function easeInOut(t: number) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  // Build SVG path string for a drill segment
  function buildSegmentPath(fromCone: ConePosition, toCone: ConePosition) {
    const x1 = pct(fromCone.x, CANVAS_W);
    const y1 = pct(fromCone.y, CANVAS_H);
    const x2 = pct(toCone.x, CANVAS_W);
    const y2 = pct(toCone.y, CANVAS_H);
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  // Build trail polyline
  function buildTrailPath() {
    if (trailPoints.length < 2) return "";
    return trailPoints
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pct(pt.x, CANVAS_W)} ${pct(pt.y, CANVAS_H)}`)
      .join(" ");
  }

  const athleteX = pct(athlete.x, CANVAS_W);
  const athleteY = pct(athlete.y, CANVAS_H);

  return (
    <div className="relative w-full h-full">
      <svg
        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
        className="w-full h-full"
        style={{ background: "transparent" }}
      >
        {/* Field grid lines */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(170,255,0,0.06)"
              strokeWidth="0.5"
            />
          </pattern>
          <filter id="glow-lime">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-orange">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-athlete">
            <feGaussianBlur stdDeviation="5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="trail-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(170,255,0,0)" />
            <stop offset="100%" stopColor="rgba(170,255,0,0.8)" />
          </linearGradient>
        </defs>

        <rect width={CANVAS_W} height={CANVAS_H} fill="url(#grid)" />

        {/* Field boundary */}
        <rect
          x="20"
          y="20"
          width={CANVAS_W - 40}
          height={CANVAS_H - 40}
          fill="none"
          stroke="rgba(170,255,0,0.12)"
          strokeWidth="1"
          strokeDasharray="8 4"
        />

        {/* Center line */}
        <line
          x1={CANVAS_W / 2}
          y1="20"
          x2={CANVAS_W / 2}
          y2={CANVAS_H - 20}
          stroke="rgba(170,255,0,0.07)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <line
          x1="20"
          y1={CANVAS_H / 2}
          x2={CANVAS_W - 20}
          y2={CANVAS_H / 2}
          stroke="rgba(170,255,0,0.07)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />

        {/* ── PATH SEGMENTS ── */}
        {showPath && drill &&
          drill.path.map((seg, i) => {
            const fromCone = getCone(seg.from);
            const toCone = getCone(seg.to);
            if (!fromCone || !toCone) return null;
            const isCompleted = completedSegments.includes(i);
            const isCurrent = athlete.segmentIndex === i && isPlaying;
            const color = MOVEMENT_COLORS[seg.movement] || "#AAFF00";

            return (
              <g key={`seg-${i}`}>
                {/* Background path (dim) */}
                <path
                  d={buildSegmentPath(fromCone, toCone)}
                  fill="none"
                  stroke={isCompleted || isCurrent ? color : "rgba(255,255,255,0.1)"}
                  strokeWidth={isCompleted || isCurrent ? 2.5 : 1.5}
                  strokeDasharray={seg.movement === "Shuffle" || seg.movement === "Backpedal" ? "8 4" : "none"}
                  opacity={isCompleted ? 0.7 : isCurrent ? 1 : 0.25}
                  filter={isCompleted || isCurrent ? "url(#glow-lime)" : undefined}
                />
                {/* Direction arrow */}
                {(isCompleted || !isPlaying) && (
                  <DirectionArrow
                    fromCone={fromCone}
                    toCone={toCone}
                    color={color}
                    opacity={isCompleted ? 0.8 : 0.3}
                  />
                )}
                {/* Segment number */}
                {showLabels && (
                  <text
                    x={(pct(fromCone.x, CANVAS_W) + pct(toCone.x, CANVAS_W)) / 2}
                    y={(pct(fromCone.y, CANVAS_H) + pct(toCone.y, CANVAS_H)) / 2 - 8}
                    fill={color}
                    fontSize="10"
                    fontFamily="Inter, sans-serif"
                    fontWeight="600"
                    textAnchor="middle"
                    opacity="0.7"
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}

        {/* ── ATHLETE TRAIL ── */}
        {isPlaying && trailPoints.length > 1 && (
          <path
            d={buildTrailPath()}
            fill="none"
            stroke="rgba(170,255,0,0.4)"
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#glow-lime)"
          />
        )}

        {/* ── CONES ── */}
        {cones.map((cone) => {
          const cx = pct(cone.x, CANVAS_W);
          const cy = pct(cone.y, CANVAS_H);
          const isStartCone = drill?.startCone === cone.id;
          const isActiveCone =
            drill &&
            isPlaying &&
            (drill.path[athlete.segmentIndex]?.from === cone.id ||
              drill.path[athlete.segmentIndex]?.to === cone.id);

          return (
            <g key={`cone-${cone.id}`}>
              {/* Glow halo */}
              <circle
                cx={cx}
                cy={cy}
                r={isActiveCone ? 18 : 14}
                fill={isActiveCone ? "rgba(249,115,22,0.2)" : "rgba(249,115,22,0.08)"}
                filter="url(#glow-orange)"
              />
              {/* Cone body */}
              <ConeShape cx={cx} cy={cy} isStart={isStartCone} isActive={!!isActiveCone} />
              {/* Label */}
              {showLabels && (
                <text
                  x={cx}
                  y={cy + 22}
                  fill={isStartCone ? "#AAFF00" : "#F97316"}
                  fontSize="11"
                  fontFamily="Barlow Condensed, sans-serif"
                  fontWeight="700"
                  textAnchor="middle"
                  letterSpacing="0.05em"
                >
                  {cone.label}
                </text>
              )}
            </g>
          );
        })}

        {/* ── ATHLETE DOT ── */}
        {drill && (
          <g>
            {/* Outer pulse ring */}
            <circle
              cx={athleteX}
              cy={athleteY}
              r="16"
              fill="rgba(170,255,0,0.1)"
              filter="url(#glow-athlete)"
            >
              {isPlaying && (
                <animate
                  attributeName="r"
                  values="12;20;12"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              )}
              {isPlaying && (
                <animate
                  attributeName="opacity"
                  values="0.3;0.1;0.3"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Athlete dot */}
            <circle
              cx={athleteX}
              cy={athleteY}
              r="8"
              fill="#AAFF00"
              filter="url(#glow-athlete)"
            />
            {/* Inner dot */}
            <circle cx={athleteX} cy={athleteY} r="3" fill="#0D1117" />
          </g>
        )}

        {/* ── COMPLETION FLASH ── */}
        {isComplete && (
          <text
            x={CANVAS_W / 2}
            y={CANVAS_H / 2}
            fill="#AAFF00"
            fontSize="28"
            fontFamily="Barlow Condensed, sans-serif"
            fontWeight="800"
            textAnchor="middle"
            letterSpacing="0.1em"
            filter="url(#glow-lime)"
            opacity="0.9"
          >
            DRILL COMPLETE
          </text>
        )}
      </svg>
    </div>
  );
}

// ── Cone SVG shape ──
function ConeShape({ cx, cy, isStart, isActive }: { cx: number; cy: number; isStart: boolean; isActive: boolean }) {
  const color = isStart ? "#AAFF00" : "#F97316";
  const size = isActive ? 12 : 10;

  return (
    <g>
      {/* Cone triangle */}
      <polygon
        points={`${cx},${cy - size} ${cx - size * 0.7},${cy + size * 0.5} ${cx + size * 0.7},${cy + size * 0.5}`}
        fill={color}
        opacity={isActive ? 1 : 0.85}
      />
      {/* Cone base */}
      <ellipse
        cx={cx}
        cy={cy + size * 0.5}
        rx={size * 0.8}
        ry={size * 0.25}
        fill={color}
        opacity={isActive ? 0.9 : 0.7}
      />
      {/* Highlight stripe */}
      <line
        x1={cx - size * 0.3}
        y1={cy - size * 0.1}
        x2={cx + size * 0.3}
        y2={cy - size * 0.1}
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1.5"
      />
    </g>
  );
}

// ── Direction Arrow ──
function DirectionArrow({
  fromCone,
  toCone,
  color,
  opacity,
}: {
  fromCone: ConePosition;
  toCone: ConePosition;
  color: string;
  opacity: number;
}) {
  const x1 = pct(fromCone.x, CANVAS_W);
  const y1 = pct(fromCone.y, CANVAS_H);
  const x2 = pct(toCone.x, CANVAS_W);
  const y2 = pct(toCone.y, CANVAS_H);

  // Midpoint
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  // Angle
  const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

  return (
    <g transform={`translate(${mx}, ${my}) rotate(${angle})`} opacity={opacity}>
      <polygon
        points="6,0 -4,-4 -4,4"
        fill={color}
      />
    </g>
  );
}
