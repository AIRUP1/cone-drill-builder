/**
 * CanvasViewport -- wraps the drill field canvas with:
 *   * Scroll-wheel zoom (0.25x - 4x)
 *   * Pinch-to-zoom (touch)
 *   * Mouse-drag pan
 *   * Touch-drag pan
 *   * Landscape rotation (0deg / 90deg / 180deg / 270deg)
 *   * Floating control toolbar (zoom in/out, rotate CW/CCW, reset)
 *   * Smooth CSS transitions on all transforms
 */
import { useRef, useState, useCallback, useEffect, type ReactNode, type WheelEvent, type MouseEvent, type TouchEvent } from "react";
import { ZoomIn, ZoomOut, RotateCw, RotateCcw, Maximize2, Move } from "lucide-react";

// -- Constants -----------------------------------------------------------------

const MIN_SCALE = 0.25;
const MAX_SCALE = 4.0;
const ZOOM_STEP = 0.15;
const ROTATION_STEP = 90; // degrees

// -- Types ---------------------------------------------------------------------

interface ViewState {
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number; // 0, 90, 180, 270
}

interface CanvasViewportProps {
  children: ReactNode;
  className?: string;
}

// -- Helpers -------------------------------------------------------------------

function clamp(val: number, min: number, max: number) {
  return Math.min(max, Math.max(min, val));
}

function fmtScale(s: number) {
  return Math.round(s * 100) + "%";
}

// -- Component -----------------------------------------------------------------

export default function CanvasViewport({ children, className = "" }: CanvasViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewState>({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const lastTouches = useRef<{ x: number; y: number; dist: number } | null>(null);

  // -- Mouse drag pan ----------------------------------------------------------

  const zoomAt = useCallback((delta: number, cx?: number, cy?: number) => {
    setView(prev => {
      const newScale = clamp(prev.scale + delta * prev.scale, MIN_SCALE, MAX_SCALE);
      const ratio = newScale / prev.scale;
      // Zoom toward the cursor/pinch center
      const container = containerRef.current;
      const rect = container?.getBoundingClientRect();
      const pivotX = cx !== undefined ? cx - (rect?.left ?? 0) : (rect?.width ?? 0) / 2;
      const pivotY = cy !== undefined ? cy - (rect?.top ?? 0) : (rect?.height ?? 0) / 2;
      const newOffsetX = pivotX - ratio * (pivotX - prev.offsetX);
      const newOffsetY = pivotY - ratio * (pivotY - prev.offsetY);
      return { ...prev, scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY };
    });
  }, []);

  const zoomIn = useCallback(() => zoomAt(ZOOM_STEP), [zoomAt]);
  const zoomOut = useCallback(() => zoomAt(-ZOOM_STEP), [zoomAt]);

  // -- Mouse drag pan ----------------------------------------------------------

  const rotateCW = useCallback(() => {
    setIsTransitioning(true);
    setView(prev => ({ ...prev, rotation: (prev.rotation + ROTATION_STEP) % 360 }));
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  const rotateCCW = useCallback(() => {
    setIsTransitioning(true);
    setView(prev => ({ ...prev, rotation: (prev.rotation - ROTATION_STEP + 360) % 360 }));
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  // -- Mouse drag pan ----------------------------------------------------------

  const resetView = useCallback(() => {
    setIsTransitioning(true);
    setView({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
    setTimeout(() => setIsTransitioning(false), 400);
  }, []);

  // -- Mouse drag pan ----------------------------------------------------------

  const handleWheel = useCallback((e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    zoomAt(delta, e.clientX, e.clientY);
  }, [zoomAt]);

  // -- Mouse drag pan ----------------------------------------------------------

  const handleMouseDown = useCallback((e: MouseEvent<HTMLDivElement>) => {
    // Don't start drag when clicking on interactive elements (buttons, inputs, links, etc.)
    const target = e.target as HTMLElement;
    const isInteractive = target.closest('button, a, input, textarea, select, [role="button"], [data-no-drag]');
    if (isInteractive) return;

    if (e.button === 1 || e.button === 0) {
      setIsDragging(true);
      dragStart.current = { x: e.clientX, y: e.clientY, ox: view.offsetX, oy: view.offsetY };
      e.preventDefault();
    }
  }, [view.offsetX, view.offsetY]);

  const handleMouseMove = useCallback((e: MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setView(prev => ({
      ...prev,
      offsetX: dragStart.current!.ox + dx,
      offsetY: dragStart.current!.oy + dy,
    }));
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    dragStart.current = null;
  }, []);

  // -- Mouse drag pan ----------------------------------------------------------

  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      dragStart.current = { x: t.clientX, y: t.clientY, ox: view.offsetX, oy: view.offsetY };
      lastTouches.current = null;
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const d = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      lastTouches.current = {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2,
        dist: d,
      };
      dragStart.current = null;
    }
  }, [view.offsetX, view.offsetY]);

  const handleTouchMove = useCallback((e: TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.touches.length === 1 && dragStart.current) {
      const t = e.touches[0];
      const dx = t.clientX - dragStart.current.x;
      const dy = t.clientY - dragStart.current.y;
      setView(prev => ({
        ...prev,
        offsetX: dragStart.current!.ox + dx,
        offsetY: dragStart.current!.oy + dy,
      }));
    } else if (e.touches.length === 2 && lastTouches.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const newDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const scaleDelta = (newDist - lastTouches.current.dist) / lastTouches.current.dist;
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;
      zoomAt(scaleDelta * 0.8, midX, midY);
      lastTouches.current = { x: midX, y: midY, dist: newDist };
    }
  }, [zoomAt]);

  const handleTouchEnd = useCallback(() => {
    dragStart.current = null;
    lastTouches.current = null;
  }, []);

  // -- Mouse drag pan ----------------------------------------------------------

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "=" || e.key === "+") { e.preventDefault(); zoomIn(); }
      if (e.key === "-") { e.preventDefault(); zoomOut(); }
      if (e.key === "0") { e.preventDefault(); resetView(); }
      if (e.key === "r" && e.shiftKey) { e.preventDefault(); rotateCW(); }
      if (e.key === "r" && !e.shiftKey) { e.preventDefault(); rotateCCW(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [zoomIn, zoomOut, resetView, rotateCW, rotateCCW]);

  // -- Mouse drag pan ----------------------------------------------------------

  const transform = `translate(${view.offsetX}px, ${view.offsetY}px) scale(${view.scale}) rotate(${view.rotation}deg)`;
  const transition = isTransitioning ? "transform 0.35s cubic-bezier(0.4,0,0.2,1)" : "none";

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ cursor: isDragging ? "grabbing" : "grab" }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Transformed content */}
      <div
        className="absolute inset-0 origin-center"
        style={{ transform, transition, willChange: "transform" }}
      >
        {children}
      </div>

      {/* -- Control Toolbar -- */}
      <div
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 px-2 py-1.5 rounded-2xl"
        style={{
          background: "rgba(10,13,18,0.88)",
          border: "1px solid rgba(170,255,0,0.18)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
        }}
        onMouseDown={e => e.stopPropagation()}
        onTouchStart={e => e.stopPropagation()}
      >
        {/* Zoom Out */}
        <ToolbarBtn onClick={zoomOut} title="Zoom Out (-)">
          <ZoomOut className="w-3.5 h-3.5" />
        </ToolbarBtn>

        {/* Scale indicator */}
        <span
          className="text-xs font-mono px-2 cursor-pointer"
          style={{ color: "rgba(170,255,0,0.8)", minWidth: "42px", textAlign: "center" }}
          onClick={resetView}
          title="Click to reset zoom"
        >
          {fmtScale(view.scale)}
        </span>

        {/* Zoom In */}
        <ToolbarBtn onClick={zoomIn} title="Zoom In (+)">
          <ZoomIn className="w-3.5 h-3.5" />
        </ToolbarBtn>

        {/* Divider */}
        <div className="w-px h-5 mx-1" style={{ background: "rgba(170,255,0,0.15)" }} />

        {/* Rotate CCW */}
        <ToolbarBtn onClick={rotateCCW} title="Rotate Counter-Clockwise (R)">
          <RotateCcw className="w-3.5 h-3.5" />
        </ToolbarBtn>

        {/* Rotation indicator */}
        <span
          className="text-xs font-mono px-1.5 cursor-pointer"
          style={{ color: "rgba(170,255,0,0.8)", minWidth: "36px", textAlign: "center" }}
          onClick={resetView}
          title="Click to reset rotation"
        >
          {view.rotation}deg
        </span>

        {/* Rotate CW */}
        <ToolbarBtn onClick={rotateCW} title="Rotate Clockwise (Shift+R)">
          <RotateCw className="w-3.5 h-3.5" />
        </ToolbarBtn>

        {/* Divider */}
        <div className="w-px h-5 mx-1" style={{ background: "rgba(170,255,0,0.15)" }} />

        {/* Reset View */}
        <ToolbarBtn onClick={resetView} title="Reset View (0)" accent>
          <Maximize2 className="w-3.5 h-3.5" />
        </ToolbarBtn>
      </div>

      {/* -- Pan hint (shows briefly on first load) -- */}
      {view.scale === 1 && view.offsetX === 0 && view.offsetY === 0 && view.rotation === 0 && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 px-3 py-1 rounded-full pointer-events-none opacity-40"
          style={{ background: "rgba(10,13,18,0.7)", border: "1px solid rgba(170,255,0,0.12)" }}
        >
          <Move className="w-3 h-3" style={{ color: "rgba(170,255,0,0.7)" }} />
          <span className="text-xs" style={{ color: "rgba(170,255,0,0.7)", fontFamily: "Barlow Condensed, sans-serif" }}>
            Drag to pan | Scroll to zoom | Toolbar to rotate
          </span>
        </div>
      )}
    </div>
  );
}

// -- ToolbarBtn ----------------------------------------------------------------

function ToolbarBtn({
  onClick,
  title,
  children,
  accent = false,
}: {
  onClick: () => void;
  title: string;
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-150"
      style={{
        color: accent ? "#AAFF00" : "rgba(170,255,0,0.65)",
        background: "transparent",
        border: "none",
        outline: "none",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.background = "rgba(170,255,0,0.12)";
        (e.currentTarget as HTMLButtonElement).style.color = "#AAFF00";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
        (e.currentTarget as HTMLButtonElement).style.color = accent ? "#AAFF00" : "rgba(170,255,0,0.65)";
      }}
    >
      {children}
    </button>
  );
}
