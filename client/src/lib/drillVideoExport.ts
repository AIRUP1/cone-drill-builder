import type { Drill } from "@/lib/drillData";
import type { RunnerIdentity } from "@/lib/runnerMotion";

export const EXPORT_WIDTH = 1280;
export const EXPORT_HEIGHT = 720;
export const EXPORT_INTRO_MS = 1_500;
export const EXPORT_OUTRO_MS = 1_800;

export type ExportPhase = "intro" | "drill" | "outro";

export type DrillExportTimeline = {
  introMs: number;
  drillMs: number;
  outroMs: number;
  totalMs: number;
};

export function createDrillExportTimeline(drillMs: number): DrillExportTimeline {
  return {
    introMs: EXPORT_INTRO_MS,
    drillMs,
    outroMs: EXPORT_OUTRO_MS,
    totalMs: EXPORT_INTRO_MS + drillMs + EXPORT_OUTRO_MS,
  };
}

export function getExportPhase(elapsedMs: number, timeline: DrillExportTimeline): ExportPhase {
  if (elapsedMs < timeline.introMs) return "intro";
  if (elapsedMs < timeline.introMs + timeline.drillMs) return "drill";
  return "outro";
}

export function getPerformanceMetrics(drill: Drill) {
  return [
    { label: "Target time", value: drill.metrics.estimatedTime },
    { label: "Distance", value: drill.metrics.totalDistance },
    { label: "Direction changes", value: `${drill.metrics.directionChanges}` },
    { label: "Cones", value: `${drill.metrics.coneCount}` },
  ];
}

type CompositionOptions = {
  drill: Drill;
  identity: RunnerIdentity;
  accent: string;
  cameraLabel: string;
};

function truncate(ctx: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (ctx.measureText(value).width <= maxWidth) return value;
  let label = value;
  while (label.length > 2 && ctx.measureText(`${label}…`).width > maxWidth) label = label.slice(0, -1);
  return `${label}…`;
}

function prepareCanvas(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  const background = ctx.createLinearGradient(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  background.addColorStop(0, "#07100d");
  background.addColorStop(0.58, "#10251a");
  background.addColorStop(1, "#07100d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  ctx.save();
  ctx.strokeStyle = "rgba(170,255,0,0.07)";
  ctx.lineWidth = 2;
  for (let x = -EXPORT_HEIGHT; x < EXPORT_WIDTH + EXPORT_HEIGHT; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + EXPORT_HEIGHT, EXPORT_HEIGHT);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBrandMark(ctx: CanvasRenderingContext2D, accent: string, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 32, 32);
  ctx.fillStyle = "#061007";
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 23);
  ctx.lineTo(x + 16, y + 7);
  ctx.lineTo(x + 24, y + 23);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMetrics(ctx: CanvasRenderingContext2D, drill: Drill, accent: string, x: number, y: number, width: number, compact = false) {
  const metrics = getPerformanceMetrics(drill);
  const gap = compact ? 10 : 14;
  const height = compact ? 58 : 78;
  const cellWidth = (width - gap * (metrics.length - 1)) / metrics.length;

  metrics.forEach((metric, index) => {
    const left = x + index * (cellWidth + gap);
    ctx.save();
    ctx.fillStyle = "rgba(3, 10, 7, 0.76)";
    ctx.strokeStyle = `${accent}88`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(left, y, cellWidth, height, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.font = `700 ${compact ? 11 : 13}px Arial, sans-serif`;
    ctx.fillText(metric.label.toUpperCase(), left + 13, y + (compact ? 19 : 23));
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${compact ? 17 : 22}px Arial, sans-serif`;
    ctx.fillText(truncate(ctx, metric.value, cellWidth - 24), left + 13, y + (compact ? 43 : 57));
    ctx.restore();
  });
}

export function drawExportIntro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  prepareCanvas(ctx);
  drawBrandMark(ctx, accent, 84, 76);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "700 15px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER · 3D SESSION", 130, 97);
  ctx.fillStyle = accent;
  ctx.font = "800 17px Arial, sans-serif";
  ctx.fillText((identity.teamName || "AIR TRAINING").toUpperCase(), 84, 196);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 60px Arial, sans-serif";
  ctx.fillText(truncate(ctx, drill.shortName.toUpperCase(), 980), 84, 270);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = "500 22px Arial, sans-serif";
  ctx.fillText(truncate(ctx, drill.name, 920), 84, 312);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "700 14px Arial, sans-serif";
  ctx.fillText(`JERSEY ${identity.jerseyNumber || "01"}  •  ${cameraLabel.toUpperCase()} CAMERA`, 84, 348);
  drawMetrics(ctx, drill, accent, 84, 500, EXPORT_WIDTH - 168);
  ctx.fillStyle = accent;
  ctx.fillRect(84, 411, 126, 5);
  ctx.fillStyle = "rgba(255,255,255,0.58)";
  ctx.font = "600 17px Arial, sans-serif";
  ctx.fillText("DRILL PERFORMANCE TARGETS", 84, 455);
}

export function drawExportDrillFrame(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  ctx.clearRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  ctx.drawImage(source, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  const lowerThird = ctx.createLinearGradient(0, EXPORT_HEIGHT - 240, 0, EXPORT_HEIGHT);
  lowerThird.addColorStop(0, "rgba(0,0,0,0)");
  lowerThird.addColorStop(1, "rgba(0,0,0,0.82)");
  ctx.fillStyle = lowerThird;
  ctx.fillRect(0, EXPORT_HEIGHT - 240, EXPORT_WIDTH, 240);
  ctx.fillStyle = "rgba(0,0,0,0.54)";
  ctx.fillRect(0, 0, EXPORT_WIDTH, 62);
  drawBrandMark(ctx, accent, 30, 15);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 18px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER", 74, 40);
  ctx.fillStyle = "rgba(255,255,255,0.56)";
  ctx.font = "700 13px Arial, sans-serif";
  ctx.fillText("3D DRILL PERFORMANCE SESSION", 74, 57);
  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.font = "800 14px Arial, sans-serif";
  ctx.fillText(cameraLabel.toUpperCase(), EXPORT_WIDTH - 30, 38);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 32px Arial, sans-serif";
  ctx.fillText(truncate(ctx, drill.shortName.toUpperCase(), 580), 36, EXPORT_HEIGHT - 132);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "600 17px Arial, sans-serif";
  ctx.fillText(`${identity.teamName || "AIR TRAINING"}  •  #${identity.jerseyNumber || "01"}`, 36, EXPORT_HEIGHT - 102);
  drawMetrics(ctx, drill, accent, 36, EXPORT_HEIGHT - 79, EXPORT_WIDTH - 72, true);
}

export function drawExportOutro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  prepareCanvas(ctx);
  drawBrandMark(ctx, accent, 84, 76);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "700 15px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER · SESSION COMPLETE", 130, 97);
  ctx.fillStyle = accent;
  ctx.font = "800 18px Arial, sans-serif";
  ctx.fillText((identity.teamName || "AIR TRAINING").toUpperCase(), 84, 194);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 54px Arial, sans-serif";
  ctx.fillText("READY FOR THE NEXT REP.", 84, 265);
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.font = "500 21px Arial, sans-serif";
  ctx.fillText(`${drill.shortName} · ${cameraLabel} perspective · Jersey ${identity.jerseyNumber || "01"}`, 84, 309);
  drawMetrics(ctx, drill, accent, 84, 475, EXPORT_WIDTH - 168);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "700 14px Arial, sans-serif";
  ctx.fillText("BUILD THE REP. OWN THE CHANGE OF DIRECTION.", 84, 660);
}
