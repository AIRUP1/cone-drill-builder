import type { Drill } from "@/lib/drillData";
import type { RunnerIdentity } from "@/lib/runnerMotion";

export type ClipExportFormat = "landscape" | "portrait";

export const EXPORT_WIDTH = 1280;
export const EXPORT_HEIGHT = 720;
export const EXPORT_PORTRAIT_WIDTH = 720;
export const EXPORT_PORTRAIT_HEIGHT = 1280;
export const EXPORT_INTRO_MS = 1_500;
export const EXPORT_OUTRO_MS = 1_800;

export const CLIP_EXPORT_FORMATS: Array<{ id: ClipExportFormat; label: string; aspect: string; socialLabel: string }> = [
  { id: "landscape", label: "Landscape", aspect: "16:9", socialLabel: "YouTube / Team Film" },
  { id: "portrait", label: "Vertical", aspect: "9:16", socialLabel: "TikTok / Instagram Reels" },
];

export type ExportPhase = "intro" | "drill" | "outro";

export type DrillExportTimeline = {
  introMs: number;
  drillMs: number;
  outroMs: number;
  totalMs: number;
};

type ExportDimensions = { width: number; height: number };

export function getExportDimensions(format: ClipExportFormat): ExportDimensions {
  return format === "portrait"
    ? { width: EXPORT_PORTRAIT_WIDTH, height: EXPORT_PORTRAIT_HEIGHT }
    : { width: EXPORT_WIDTH, height: EXPORT_HEIGHT };
}

export function getExportFormatLabel(format: ClipExportFormat) {
  return CLIP_EXPORT_FORMATS.find((item) => item.id === format)?.socialLabel ?? "Team Film";
}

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
  format?: ClipExportFormat;
};

function truncate(ctx: CanvasRenderingContext2D, value: string, maxWidth: number) {
  if (ctx.measureText(value).width <= maxWidth) return value;
  let label = value;
  while (label.length > 2 && ctx.measureText(`${label}…`).width > maxWidth) label = label.slice(0, -1);
  return `${label}…`;
}

function getFormat(options: CompositionOptions) {
  return options.format ?? "landscape";
}

function prepareCanvas(ctx: CanvasRenderingContext2D, dimensions: ExportDimensions) {
  ctx.clearRect(0, 0, dimensions.width, dimensions.height);
  const background = ctx.createLinearGradient(0, 0, dimensions.width, dimensions.height);
  background.addColorStop(0, "#07100d");
  background.addColorStop(0.58, "#10251a");
  background.addColorStop(1, "#07100d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, dimensions.width, dimensions.height);
  ctx.save();
  ctx.strokeStyle = "rgba(170,255,0,0.07)";
  ctx.lineWidth = 2;
  for (let x = -dimensions.height; x < dimensions.width + dimensions.height; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + dimensions.height, dimensions.height);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBrandMark(ctx: CanvasRenderingContext2D, accent: string, x: number, y: number, size = 32) {
  ctx.save();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = "#061007";
  ctx.beginPath();
  ctx.moveTo(x + size * 0.25, y + size * 0.72);
  ctx.lineTo(x + size * 0.5, y + size * 0.22);
  ctx.lineTo(x + size * 0.75, y + size * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMetricBox(ctx: CanvasRenderingContext2D, metric: { label: string; value: string }, accent: string, x: number, y: number, width: number, height: number, compact = false) {
  ctx.save();
  ctx.fillStyle = "rgba(3, 10, 7, 0.76)";
  ctx.strokeStyle = `${accent}88`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.48)";
  ctx.font = `700 ${compact ? 11 : 13}px Arial, sans-serif`;
  ctx.fillText(metric.label.toUpperCase(), x + 13, y + (compact ? 19 : 23));
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${compact ? 17 : 22}px Arial, sans-serif`;
  ctx.fillText(truncate(ctx, metric.value, width - 24), x + 13, y + (compact ? 43 : 57));
  ctx.restore();
}

function drawMetricsRow(ctx: CanvasRenderingContext2D, drill: Drill, accent: string, x: number, y: number, width: number, compact = false) {
  const metrics = getPerformanceMetrics(drill);
  const gap = compact ? 10 : 14;
  const height = compact ? 58 : 78;
  const cellWidth = (width - gap * (metrics.length - 1)) / metrics.length;
  metrics.forEach((metric, index) => drawMetricBox(ctx, metric, accent, x + index * (cellWidth + gap), y, cellWidth, height, compact));
}

function drawMetricsGrid(ctx: CanvasRenderingContext2D, drill: Drill, accent: string, x: number, y: number, width: number) {
  const metrics = getPerformanceMetrics(drill);
  const gap = 12;
  const cardWidth = (width - gap) / 2;
  metrics.forEach((metric, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    drawMetricBox(ctx, metric, accent, x + column * (cardWidth + gap), y + row * 84, cardWidth, 70, true);
  });
}

function drawCoverImage(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, dimensions: ExportDimensions) {
  const sourceRatio = source.width / source.height;
  const targetRatio = dimensions.width / dimensions.height;
  let sx = 0;
  let sy = 0;
  let sw = source.width;
  let sh = source.height;
  if (sourceRatio > targetRatio) {
    sw = source.height * targetRatio;
    sx = (source.width - sw) / 2;
  } else {
    sh = source.width / targetRatio;
    sy = (source.height - sh) / 2;
  }
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, dimensions.width, dimensions.height);
}

function drawLandscapeIntro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  prepareCanvas(ctx, { width: EXPORT_WIDTH, height: EXPORT_HEIGHT });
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
  drawMetricsRow(ctx, drill, accent, 84, 500, EXPORT_WIDTH - 168);
  ctx.fillStyle = accent;
  ctx.fillRect(84, 411, 126, 5);
  ctx.fillStyle = "rgba(255,255,255,0.58)";
  ctx.font = "600 17px Arial, sans-serif";
  ctx.fillText("DRILL PERFORMANCE TARGETS", 84, 455);
}

function drawPortraitIntro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  const dimensions = getExportDimensions("portrait");
  prepareCanvas(ctx, dimensions);
  drawBrandMark(ctx, accent, 48, 54, 38);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "700 13px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER", 100, 76);
  ctx.fillStyle = accent;
  ctx.font = "800 14px Arial, sans-serif";
  ctx.fillText("VERTICAL PERFORMANCE SESSION", 48, 170);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 48px Arial, sans-serif";
  ctx.fillText(truncate(ctx, drill.shortName.toUpperCase(), 624), 48, 232);
  ctx.fillStyle = "rgba(255,255,255,0.68)";
  ctx.font = "600 20px Arial, sans-serif";
  ctx.fillText(truncate(ctx, drill.name, 624), 48, 270);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "700 13px Arial, sans-serif";
  ctx.fillText(`${identity.teamName || "AIR TRAINING"}  •  #${identity.jerseyNumber || "01"}`, 48, 338);
  ctx.fillText(`${cameraLabel.toUpperCase()} CAMERA  •  READY TO REP`, 48, 363);
  ctx.fillStyle = accent;
  ctx.fillRect(48, 425, 104, 5);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "700 15px Arial, sans-serif";
  ctx.fillText("PERFORMANCE TARGETS", 48, 465);
  drawMetricsGrid(ctx, drill, accent, 48, 510, dimensions.width - 96);
  ctx.fillStyle = "rgba(255,255,255,0.44)";
  ctx.font = "700 12px Arial, sans-serif";
  ctx.fillText("BUILT FOR TIKTOK + INSTAGRAM REELS", 48, 1160);
  ctx.fillStyle = accent;
  ctx.font = "800 19px Arial, sans-serif";
  ctx.fillText("BUILD THE REP. OWN THE CHANGE.", 48, 1202);
}

export function drawExportIntro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  if (getFormat(options) === "portrait") drawPortraitIntro(ctx, options);
  else drawLandscapeIntro(ctx, options);
}

function drawLandscapeDrillFrame(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, options: CompositionOptions) {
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
  drawMetricsRow(ctx, drill, accent, 36, EXPORT_HEIGHT - 79, EXPORT_WIDTH - 72, true);
}

function drawPortraitDrillFrame(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  const dimensions = getExportDimensions("portrait");
  ctx.clearRect(0, 0, dimensions.width, dimensions.height);
  drawCoverImage(ctx, source, dimensions);
  const header = ctx.createLinearGradient(0, 0, 0, 126);
  header.addColorStop(0, "rgba(0,0,0,0.86)");
  header.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = header;
  ctx.fillRect(0, 0, dimensions.width, 140);
  drawBrandMark(ctx, accent, 24, 22, 30);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER", 66, 45);
  ctx.fillStyle = accent;
  ctx.font = "800 11px Arial, sans-serif";
  ctx.fillText(`${cameraLabel.toUpperCase()} · 9:16`, 66, 63);
  const lowerThird = ctx.createLinearGradient(0, dimensions.height - 460, 0, dimensions.height);
  lowerThird.addColorStop(0, "rgba(0,0,0,0)");
  lowerThird.addColorStop(1, "rgba(0,0,0,0.9)");
  ctx.fillStyle = lowerThird;
  ctx.fillRect(0, dimensions.height - 470, dimensions.width, 470);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 31px Arial, sans-serif";
  ctx.fillText(truncate(ctx, drill.shortName.toUpperCase(), 640), 28, dimensions.height - 300);
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.font = "600 16px Arial, sans-serif";
  ctx.fillText(`${identity.teamName || "AIR TRAINING"}  •  #${identity.jerseyNumber || "01"}`, 28, dimensions.height - 270);
  drawMetricsGrid(ctx, drill, accent, 28, dimensions.height - 230, dimensions.width - 56);
}

export function drawExportDrillFrame(ctx: CanvasRenderingContext2D, source: HTMLCanvasElement, options: CompositionOptions) {
  if (getFormat(options) === "portrait") drawPortraitDrillFrame(ctx, source, options);
  else drawLandscapeDrillFrame(ctx, source, options);
}

function drawLandscapeOutro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  prepareCanvas(ctx, { width: EXPORT_WIDTH, height: EXPORT_HEIGHT });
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
  drawMetricsRow(ctx, drill, accent, 84, 475, EXPORT_WIDTH - 168);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "700 14px Arial, sans-serif";
  ctx.fillText("BUILD THE REP. OWN THE CHANGE OF DIRECTION.", 84, 660);
}

function drawPortraitOutro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  const { drill, identity, accent, cameraLabel } = options;
  const dimensions = getExportDimensions("portrait");
  prepareCanvas(ctx, dimensions);
  drawBrandMark(ctx, accent, 48, 54, 38);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "700 13px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER · SESSION COMPLETE", 100, 76);
  ctx.fillStyle = accent;
  ctx.font = "800 15px Arial, sans-serif";
  ctx.fillText((identity.teamName || "AIR TRAINING").toUpperCase(), 48, 210);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 45px Arial, sans-serif";
  ctx.fillText("READY FOR", 48, 278);
  ctx.fillText("THE NEXT REP.", 48, 332);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "600 16px Arial, sans-serif";
  ctx.fillText(`${drill.shortName} · #${identity.jerseyNumber || "01"} · ${cameraLabel}`, 48, 380);
  ctx.fillStyle = accent;
  ctx.fillRect(48, 465, 104, 5);
  ctx.fillStyle = "rgba(255,255,255,0.62)";
  ctx.font = "700 15px Arial, sans-serif";
  ctx.fillText("SESSION PERFORMANCE", 48, 505);
  drawMetricsGrid(ctx, drill, accent, 48, 550, dimensions.width - 96);
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = "700 12px Arial, sans-serif";
  ctx.fillText("TAG YOUR TEAM · SAVE THE REP · SHARE THE WORK", 48, 1160);
  ctx.fillStyle = accent;
  ctx.font = "800 18px Arial, sans-serif";
  ctx.fillText("CONE DRILL BUILDER", 48, 1202);
}

export function drawExportOutro(ctx: CanvasRenderingContext2D, options: CompositionOptions) {
  if (getFormat(options) === "portrait") drawPortraitOutro(ctx, options);
  else drawLandscapeOutro(ctx, options);
}
