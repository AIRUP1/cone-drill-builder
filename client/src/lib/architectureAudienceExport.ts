import {
  ARCHITECTURE_AUDIENCES,
  getArchitectureReportingBasis,
  getAudienceKpis,
  type ArchitectureAudienceKpi,
  type ArchitectureReportContext,
} from "@shared/architectureExports";
import type { jsPDF } from "jspdf";

const BACKGROUND = "#050907";
const PANEL = "#0d1712";
const TEXT = "#f2f6f3";
const MUTED = "#aab8af";
const BORDER = "#26382d";
export const ARCHITECTURE_EXPORT_MAX_EDGE = 4400;
const MAX_EXPORT_PIXELS = 8_000_000;
const STATUS = {
  on_track: { label: "On track", color: "#aaff00" },
  watch: { label: "Watch", color: "#fbbf24" },
  off_track: { label: "Off track", color: "#fb7185" },
};

/** Center a complete image inside a rectangle, retaining its aspect ratio. */
export function getArchitectureReportFit(
  sourceWidth: number,
  sourceHeight: number,
  boxWidth: number,
  boxHeight: number,
) {
  if (![sourceWidth, sourceHeight, boxWidth, boxHeight].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error("Export dimensions must be finite and greater than zero.");
  }
  const scale = Math.min(boxWidth / sourceWidth, boxHeight / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return { x: (boxWidth - width) / 2, y: (boxHeight - height) / 2, width, height, scale };
}

/** No minimum-ratio floor: even a huge mobile map must stay under the cap. */
export function getArchitectureExportDimensions(width: number, height: number, preferredRatio = 2) {
  if (![width, height, preferredRatio].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error("Export dimensions must be finite and greater than zero.");
  }
  const scale = Math.min(
    preferredRatio,
    ARCHITECTURE_EXPORT_MAX_EDGE / Math.max(width, height),
    Math.sqrt(MAX_EXPORT_PIXELS / (width * height)),
  );
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

export function sanitizeArchitectureReportFilename(value: string) {
  return value.normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "") || "architecture";
}

export function getArchitectureReportFilename(context: ArchitectureReportContext, format: "png" | "pdf") {
  const date = Number.isFinite(context.capturedAt) && !Number.isNaN(new Date(context.capturedAt).getTime())
    ? new Date(context.capturedAt).toISOString().slice(0, 10)
    : "undated";
  return `cone-drill-builder-${sanitizeArchitectureReportFilename(context.audience)}-${sanitizeArchitectureReportFilename(context.view)}-${sanitizeArchitectureReportFilename(context.selectedNodeId)}-${date}.${format}`;
}

export function getArchitectureReportPages(): readonly ["cover", "map", "kpis"] {
  return ["cover", "map", "kpis"];
}

function timestamp(value: number | null) {
  if (value === null) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

function copyright(context: ArchitectureReportContext) {
  const date = new Date(context.capturedAt);
  const year = Number.isNaN(date.getTime()) ? "Year unavailable" : date.getUTCFullYear();
  return `Copyright ${year} AIR AGENTS LLC. All rights reserved.`;
}

function audiencePreset(context: ArchitectureReportContext) {
  const preset = ARCHITECTURE_AUDIENCES.find(item => item.id === context.audience);
  if (!preset) throw new Error("Unknown report audience.");
  return preset;
}

// Built-in PDF fonts do not support every web glyph. Keep comparisons readable.
function pdfText(value: string) {
  return value.replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/[—–−]/g, "-").replace(/→/g, "->").replace(/\u00a0/g, " ");
}

async function captureMap(node: HTMLElement) {
  if (document.fonts?.ready) await document.fonts.ready;
  const width = Math.ceil(Math.max(node.scrollWidth, node.clientWidth, 1));
  const height = Math.ceil(Math.max(node.scrollHeight, node.clientHeight, 1));
  const dimensions = getArchitectureExportDimensions(width, height);
  const { toCanvas } = await import("html-to-image");
  // fontEmbedCSS takes precedence over skipFonts and affects the export clone only.
  // An explicit system-font override avoids missing cross-origin web fonts while
  // retaining the app's computed layout, selected state, perspective and children.
  return toCanvas(node, {
    backgroundColor: BACKGROUND,
    cacheBust: false,
    skipFonts: true,
    fontEmbedCSS: "* { font-family: Arial, Helvetica, sans-serif !important; }",
    pixelRatio: 1,
    width,
    height,
    canvasWidth: dimensions.width,
    canvasHeight: dimensions.height,
    style: { margin: "0", transform: "none", transformOrigin: "top left", overflow: "visible" },
  });
}

function drawPageBase(pdf: jsPDF, context: ArchitectureReportContext, page: number, label: string) {
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const preset = audiencePreset(context);
  pdf.setFillColor(BACKGROUND);
  pdf.rect(0, 0, width, height, "F");
  pdf.setFillColor(preset.color);
  pdf.rect(0, 0, width, 5, "F");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.setTextColor(TEXT);
  pdf.text("CONE DRILL BUILDER", 40, 37);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(MUTED);
  pdf.text("AIR AGENTS LLC / ARCHITECTURE REPORT", width - 40, 37, { align: "right" });
  pdf.setDrawColor(BORDER);
  pdf.line(40, height - 48, width - 40, height - 48);
  pdf.setFontSize(8);
  pdf.text(copyright(context), 40, height - 26);
  pdf.text(`${preset.label} / ${label} / ${page} of 3`, width - 40, height - 26, { align: "right" });
}

function writePdf(
  pdf: jsPDF, value: string, x: number, y: number, width: number,
  fontSize = 11, color = TEXT, bold = false,
) {
  pdf.setFont("helvetica", bold ? "bold" : "normal");
  pdf.setFontSize(fontSize);
  pdf.setTextColor(color);
  const lines = pdf.splitTextToSize(pdfText(value), width) as string[];
  pdf.text(lines, x, y);
  return lines.length * fontSize * 1.15;
}

function drawCover(pdf: jsPDF, context: ArchitectureReportContext) {
  drawPageBase(pdf, context, 1, "Cover");
  const preset = audiencePreset(context);
  const basis = getArchitectureReportingBasis(context.dataMode);
  const width = pdf.internal.pageSize.getWidth();
  writePdf(pdf, `${preset.label.toUpperCase()} PERSPECTIVE`, 40, 85, width - 80, 11, preset.color, true);
  const titleHeight = writePdf(pdf, context.title || "Platform Architecture", 40, 128, width - 100, 32, TEXT, true);
  const descriptionY = 128 + titleHeight + 13;
  writePdf(pdf, preset.description, 40, descriptionY, width - 100, 13, MUTED);
  const focusY = Math.max(238, descriptionY + 44);
  pdf.setFillColor(PANEL);
  pdf.setDrawColor(BORDER);
  pdf.roundedRect(40, focusY, width - 80, 113, 8, 8, "FD");
  writePdf(pdf, "CURRENT FOCUS", 56, focusY + 22, width - 112, 9, preset.color, true);
  writePdf(pdf, context.selectedNodeTitle || context.selectedNodeId || "Complete architecture", 56, focusY + 47, width - 112, 17, TEXT, true);
  writePdf(pdf, `View: ${context.view} / Node: ${context.selectedNodeId || "Not selected"}`, 56, focusY + 88, width - 112, 10, MUTED);
  const basisY = focusY + 141;
  writePdf(pdf, `REPORTING BASIS: ${basis.label.toUpperCase()}`, 40, basisY, width - 80, 10, preset.color, true);
  const basisHeight = writePdf(pdf, basis.description, 40, basisY + 20, width - 80, 11, MUTED);
  writePdf(pdf, `Captured: ${timestamp(context.capturedAt)} / Scorecard updated: ${timestamp(context.scorecardUpdatedAt)}`, 40, basisY + 30 + basisHeight, width - 80, 10, TEXT);
  writePdf(pdf, "PACKAGE / 01 Branded cover / 02 Complete current map / 03 Audience KPI scorecard", 40, 526, width - 80, 9, MUTED);
}

function drawMap(pdf: jsPDF, map: HTMLCanvasElement, context: ArchitectureReportContext) {
  drawPageBase(pdf, context, 2, "Current map");
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const preset = audiencePreset(context);
  writePdf(pdf, "THE COMPLETE CURRENT VIEW", 40, 79, width - 80, 20, TEXT, true);
  writePdf(pdf, `View: ${context.view} / Focus: ${context.selectedNodeTitle || context.selectedNodeId}`, 40, 102, width - 80, 10, MUTED);
  const top = 127;
  const boxWidth = width - 80;
  const boxHeight = height - top - 88;
  pdf.setFillColor(PANEL);
  pdf.setDrawColor(BORDER);
  pdf.roundedRect(40, top, boxWidth, boxHeight, 8, 8, "FD");
  const fit = getArchitectureReportFit(map.width, map.height, boxWidth - 16, boxHeight - 16);
  pdf.addImage(map.toDataURL("image/png"), "PNG", 48 + fit.x, top + 8 + fit.y, fit.width, fit.height, undefined, "FAST");
  writePdf(pdf, `${getArchitectureReportingBasis(context.dataMode).label} / Full map fitted proportionally; selected view and node retained.`, 40, height - 64, width - 80, 9, preset.color);
}

function drawKpiCard(pdf: jsPDF, kpi: ArchitectureAudienceKpi, context: ArchitectureReportContext, x: number, y: number, width: number, height: number) {
  const status = STATUS[kpi.status];
  const basis = getArchitectureReportingBasis(context.dataMode);
  pdf.setFillColor(PANEL);
  pdf.setDrawColor(BORDER);
  pdf.roundedRect(x, y, width, height, 7, 7, "FD");
  pdf.setFillColor(status.color);
  pdf.rect(x, y + 12, 3, height - 24, "F");
  const left = x + 15;
  const innerWidth = width - 30;
  let cursor = y + 21;
  cursor += writePdf(pdf, kpi.metric, left, cursor, innerWidth, 12, TEXT, true) + 2;
  cursor += writePdf(pdf, kpi.stageTitle, left, cursor, innerWidth, 8, MUTED) + 5;
  cursor += writePdf(pdf, `${basis.actualLabel}: ${kpi.actualLabel} / Target: ${kpi.targetLabel}`, left, cursor, innerWidth, 10, TEXT, true) + 4;
  cursor += writePdf(pdf, `${status.label} / Progress: ${kpi.rawProgressPercent}% of target / ${kpi.direction === "higher" ? "Higher" : "Lower"} is better`, left, cursor, innerWidth, 9, status.color) + 2;
  pdf.setFillColor(BORDER);
  pdf.roundedRect(left, cursor, innerWidth, 4, 2, 2, "F");
  pdf.setFillColor(status.color);
  const progress = Math.min(100, Math.max(0, kpi.progressPercent));
  if (progress > 0) pdf.roundedRect(left, cursor, innerWidth * progress / 100, 4, 2, 2, "F");
  cursor += 17;
  cursor += writePdf(pdf, `Source: ${kpi.dataSource || "Not supplied"}`, left, cursor, innerWidth, 9, MUTED) + 2;
  cursor += writePdf(pdf, `Cadence: ${kpi.cadence || "Not supplied"}`, left, cursor, innerWidth, 9, MUTED) + 2;
  writePdf(pdf, `Accountable owner: ${kpi.accountableOwner || "Not assigned"}`, left, cursor, innerWidth, 9, TEXT);
}

function drawKpis(pdf: jsPDF, context: ArchitectureReportContext) {
  drawPageBase(pdf, context, 3, "KPI summary");
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const preset = audiencePreset(context);
  const basis = getArchitectureReportingBasis(context.dataMode);
  const kpis = getAudienceKpis(context.stages, context.audience);
  writePdf(pdf, `${preset.label.toUpperCase()} / KPI SCORECARD`, 40, 79, width - 80, 20, TEXT, true);
  writePdf(pdf, `${basis.label}: ${basis.description}`, 40, 101, width - 80, 10, MUTED);
  const gap = 14;
  const cardWidth = (width - 80 - gap) / 2;
  const cardHeight = (height - 223 - gap) / 2;
  kpis.forEach((kpi, index) => drawKpiCard(pdf, kpi, context, 40 + (index % 2) * (cardWidth + gap), 141 + Math.floor(index / 2) * (cardHeight + gap), cardWidth, cardHeight));
  if (!kpis.length) writePdf(pdf, "No audience KPIs are present in the supplied snapshot. No substitute values have been added.", 40, 170, width - 80, 13, MUTED);
  writePdf(pdf, `Captured ${timestamp(context.capturedAt)} / Updated ${timestamp(context.scorecardUpdatedAt)} / Progress bars capped at 100%; numeric progress may exceed target.`, 40, height - 64, width - 80, 8, MUTED);
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, value: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > width && line) {
        lines.push(line);
        line = word;
      } else line = candidate;
    }
    lines.push(line);
  }
  return lines;
}

function writeCanvas(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, width: number, size: number, color = TEXT, bold = false) {
  ctx.font = `${bold ? "700" : "400"} ${size}px Arial, Helvetica, sans-serif`;
  ctx.fillStyle = color;
  const lines = wrapCanvasText(ctx, value, width);
  lines.forEach((line, index) => ctx.fillText(line, x, y + index * size * 1.35));
  return lines.length * size * 1.35;
}

function drawBrandedPng(map: HTMLCanvasElement, context: ArchitectureReportContext) {
  const preset = audiencePreset(context);
  const basis = getArchitectureReportingBasis(context.dataMode);
  const kpis = getAudienceKpis(context.stages, context.audience);
  // Layout units are independent of output pixels. The complete composite is
  // scaled once, so header/sidebar cannot push the raster beyond the edge cap.
  const logicalWidth = 1800;
  const margin = 44;
  const sidebarWidth = 430;
  const mapBoxWidth = logicalWidth - margin * 3 - sidebarWidth;
  const mapBoxHeight = Math.max(700, Math.min(1900, mapBoxWidth * map.height / map.width));
  const measure = document.createElement("canvas").getContext("2d");
  if (!measure) throw new Error("Canvas export is not supported by this browser.");
  const textHeight = (value: string, width: number, size: number, bold = false) => {
    measure.font = `${bold ? "700" : "400"} ${size}px Arial, Helvetica, sans-serif`;
    return wrapCanvasText(measure, value, width).length * size * 1.35;
  };
  const title = `${context.title || "Platform Architecture"} / ${preset.label}`;
  const focus = `View: ${context.view} / Focus: ${context.selectedNodeTitle || context.selectedNodeId} / Node: ${context.selectedNodeId || "Not selected"}`;
  const headerHeight = 116 + textHeight(title, logicalWidth - margin * 2, 36, true) + textHeight(focus, logicalWidth - margin * 2, 19);
  const cardFields = kpis.map(kpi => [
    { text: kpi.metric, size: 22, color: TEXT, bold: true },
    { text: kpi.stageTitle, size: 16, color: MUTED },
    { text: `${basis.actualLabel}: ${kpi.actualLabel}`, size: 21, color: TEXT, bold: true },
    { text: `Target: ${kpi.targetLabel}`, size: 18, color: MUTED },
    { text: `${STATUS[kpi.status].label} / ${kpi.rawProgressPercent}% of target`, size: 17, color: STATUS[kpi.status].color },
    { text: `${kpi.direction === "higher" ? "Higher" : "Lower"} is better`, size: 16, color: MUTED },
    { text: `Source: ${kpi.dataSource || "Not supplied"}`, size: 16, color: MUTED },
    { text: `Cadence: ${kpi.cadence || "Not supplied"}`, size: 16, color: MUTED },
    { text: `Accountable owner: ${kpi.accountableOwner || "Not assigned"}`, size: 16, color: TEXT },
  ]);
  const cardHeights = cardFields.map(fields => 32 + fields.reduce((sum, field) => sum + textHeight(field.text, sidebarWidth - 36, field.size, field.bold) + 7, 0) + 10);
  const sidebarHeight = 64 + cardHeights.reduce((sum, value) => sum + value + 16, 0);
  const contentHeight = Math.max(mapBoxHeight, sidebarHeight);
  const basisText = `REPORTING BASIS / ${basis.label}. ${basis.description}`;
  const footerHeight = 115 + textHeight(basisText, logicalWidth - margin * 2, 19);
  const logicalHeight = headerHeight + contentHeight + footerHeight + margin;
  const dimensions = getArchitectureExportDimensions(logicalWidth, logicalHeight);
  const output = document.createElement("canvas");
  output.width = dimensions.width;
  output.height = dimensions.height;
  const ctx = output.getContext("2d");
  if (!ctx) throw new Error("Canvas export is not supported by this browser.");
  ctx.scale(output.width / logicalWidth, output.height / logicalHeight);
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, logicalWidth, logicalHeight);
  ctx.fillStyle = preset.color;
  ctx.fillRect(0, 0, logicalWidth, 8);
  writeCanvas(ctx, "CONE DRILL BUILDER / AIR AGENTS LLC", margin, 56, logicalWidth - margin * 2, 19, preset.color, true);
  let headingY = 105;
  headingY += writeCanvas(ctx, title, margin, headingY, logicalWidth - margin * 2, 36, TEXT, true) + 12;
  writeCanvas(ctx, focus, margin, headingY, logicalWidth - margin * 2, 19, MUTED);
  ctx.fillStyle = PANEL;
  ctx.fillRect(margin, headerHeight, mapBoxWidth, contentHeight);
  const fit = getArchitectureReportFit(map.width, map.height, mapBoxWidth - 24, contentHeight - 24);
  ctx.drawImage(map, margin + 12 + fit.x, headerHeight + 12 + fit.y, fit.width, fit.height);
  const sidebarX = margin * 2 + mapBoxWidth;
  writeCanvas(ctx, `${preset.label.toUpperCase()} / KPI SUMMARY`, sidebarX, headerHeight + 24, sidebarWidth, 20, preset.color, true);
  let cardY = headerHeight + 53;
  cardFields.forEach((fields, index) => {
    ctx.fillStyle = PANEL;
    ctx.fillRect(sidebarX, cardY, sidebarWidth, cardHeights[index]);
    ctx.fillStyle = STATUS[kpis[index].status].color;
    ctx.fillRect(sidebarX, cardY, 3, cardHeights[index]);
    let cursor = cardY + 28;
    fields.forEach(field => { cursor += writeCanvas(ctx, field.text, sidebarX + 18, cursor, sidebarWidth - 36, field.size, field.color, field.bold) + 7; });
    ctx.fillStyle = BORDER;
    ctx.fillRect(sidebarX + 18, cursor - 1, sidebarWidth - 36, 5);
    ctx.fillStyle = STATUS[kpis[index].status].color;
    ctx.fillRect(sidebarX + 18, cursor - 1, (sidebarWidth - 36) * Math.min(100, Math.max(0, kpis[index].progressPercent)) / 100, 5);
    cardY += cardHeights[index] + 16;
  });
  if (!kpis.length) writeCanvas(ctx, "No audience KPIs supplied. No substitute values added.", sidebarX, cardY + 20, sidebarWidth, 20, MUTED);
  let footerY = headerHeight + contentHeight + 42;
  footerY += writeCanvas(ctx, basisText, margin, footerY, logicalWidth - margin * 2, 19, preset.color) + 16;
  footerY += writeCanvas(ctx, `Captured: ${timestamp(context.capturedAt)} / Scorecard updated: ${timestamp(context.scorecardUpdatedAt)}`, margin, footerY, logicalWidth - margin * 2, 17, MUTED) + 12;
  writeCanvas(ctx, copyright(context), margin, footerY, logicalWidth - margin * 2, 17, MUTED);
  return output;
}

async function downloadPng(canvas: HTMLCanvasElement, filename: string) {
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("PNG encoding failed.")), "image/png"));
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    // Give the browser time to consume the object URL before revoking it.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/** Capture the caller's current view; never change application state or add data. */
export async function exportArchitectureAudience(
  node: HTMLElement,
  format: "png" | "pdf",
  context: ArchitectureReportContext,
): Promise<void> {
  audiencePreset(context);
  // Freeze the supplied record values before asynchronous font/image work.
  const snapshot: ArchitectureReportContext = { ...context, stages: context.stages.map(stage => ({ ...stage, kpiTargets: stage.kpiTargets.map(kpi => ({ ...kpi })) })) };
  const map = await captureMap(node);
  let composite: HTMLCanvasElement | undefined;
  try {
    if (format === "png") {
      composite = drawBrandedPng(map, snapshot);
      await downloadPng(composite, getArchitectureReportFilename(snapshot, format));
      return;
    }
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4", compress: true });
    pdf.setProperties({ title: `${snapshot.title} / ${audiencePreset(snapshot).label}`, author: "AIR AGENTS LLC", subject: getArchitectureReportingBasis(snapshot.dataMode).label, creator: "Cone Drill Builder" });
    getArchitectureReportPages().forEach((page, index) => {
      if (index > 0) pdf.addPage("a4", "landscape");
      if (page === "cover") drawCover(pdf, snapshot);
      else if (page === "map") drawMap(pdf, map, snapshot);
      else drawKpis(pdf, snapshot);
    });
    pdf.save(getArchitectureReportFilename(snapshot, format));
  } finally {
    // Release large pixel buffers promptly on mobile, including failed exports.
    map.width = 1;
    map.height = 1;
    if (composite) { composite.width = 1; composite.height = 1; }
  }
}
