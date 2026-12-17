import type { jsPDF } from "jspdf";
import { analyzeFortyMarks, FPS_CHOICES, MARKS, MPH_PER_FPS, type FortyMarks } from "./fortyYardAnalyzer";

export type SplitReportFormat = "pdf" | "csv";
export interface SplitReportInput {
  marks: FortyMarks;
  fps: number;
  fileName: string;
  athlete?: string;
  team?: string;
  notes?: string;
  capturedAt?: Date;
}
export const SPLIT_REPORT_LIMITATIONS = [
  "Video-derived manual timing for progress tracking only; not official, laser, or certified timing.",
  "Frame seeking and fps estimates vary by browser. The selected fps defines a timing grid, not guaranteed accuracy.",
  "Use encoded playback fps and a normal-speed clip. Slow-motion timelines are not real-world dash times.",
  "Speeds are averages between marked yard lines, not instantaneous peak speed. Missing marks create longer intervals.",
  "The report contains timing data only. The video is not included or uploaded. Exported files can be shared by anyone who has them.",
];

function cleanText(value: string, limit: number) {
  return value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, limit);
}

/** Freeze the exact values selected when the export is clicked; no asynchronous state reads. */
export function buildSplitReport(input: SplitReportInput) {
  if (!FPS_CHOICES.includes(input.fps)) throw new Error("Choose a supported playback fps before exporting.");
  const result = analyzeFortyMarks({ ...input.marks });
  if (result.errors.length) throw new Error("Correct the mark order before exporting a report.");
  if (!result.intervals.length) throw new Error("Mark Start and at least one later yard line to export a split report.");
  if (result.intervals.some(interval => ![interval.secs, interval.feetPerSecond, interval.mph].every(Number.isFinite))) throw new Error("The split values cannot be exported. Recheck your marks.");
  if (Object.values(input.marks).some(time => time != null && !Number.isSafeInteger(Math.round(time * input.fps)))) throw new Error("The estimated frame indexes cannot be exported. Recheck your marks and playback fps.");
  const date = input.capturedAt ?? new Date();
  if (!Number.isFinite(date.getTime())) throw new Error("The report timestamp is invalid.");
  const complete = result.total != null;
  return {
    title: "40-Yard Dash Performance Split Report",
    capturedAt: date.toISOString(),
    status: complete ? "Complete 40-yard run" : "Partial run - finish not marked",
    complete,
    fps: input.fps,
    timingGridSeconds: 1 / input.fps,
    fileName: cleanText(input.fileName.split(/[\\/]/).pop() ?? "", 160),
    athlete: cleanText(input.athlete ?? "", 80),
    team: cleanText(input.team ?? "", 80),
    notes: cleanText(input.notes ?? "", 300),
    totalSeconds: result.total,
    averageFeetPerSecond: result.total != null ? 120 / result.total : null,
    averageMph: result.total != null ? 120 / result.total * MPH_PER_FPS : null,
    marks: MARKS.map(mark => {
      const time = input.marks[mark.key];
      return {
        label: mark.label,
        yards: mark.yards,
        timestampSeconds: time ?? null,
        frame: time != null ? Math.round(time * input.fps) : null,
        elapsedSeconds: time != null ? time - input.marks.start! : null,
      };
    }),
    intervals: result.intervals.map(interval => ({ ...interval })),
    fastest: result.fastest ? { ...result.fastest } : null,
    limitations: [...SPLIT_REPORT_LIMITATIONS],
  };
}
export type SplitReport = ReturnType<typeof buildSplitReport>;

export function getSplitReportFilename(report: SplitReport, format: SplitReportFormat) {
  const athlete = report.athlete.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
  const timestamp = report.capturedAt.replace(/[:.]/g, "-");
  return `cone-drill-40-yard-splits${athlete ? `-${athlete}` : ""}-${timestamp}.${format}`;
}

/** Quote all cells; neutralize spreadsheet formula triggers in untrusted text only. */
export function splitReportCsvCell(value: string | number | null) {
  let text = value == null ? "" : typeof value === "number" ? (Number.isFinite(value) ? String(value) : "") : value;
  if (typeof value === "string" && /^[\s\u0000-\u001f]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function splitReportToCsv(report: SplitReport): string {
  const rows: Array<Array<string | number | null>> = [
    ["Cone Drill Builder", report.title], ["Copyright", "AIR AGENTS LLC"],
    ["Captured at (UTC)", report.capturedAt], ["Report status", report.status],
    ["Athlete", report.athlete], ["Team", report.team], ["Source video filename", report.fileName],
    ["Clip playback fps", report.fps], ["Timing grid (s/frame; not guaranteed accuracy)", report.timingGridSeconds],
    ["40-yard elapsed time (s)", report.totalSeconds], ["40-yard average speed (ft/s)", report.averageFeetPerSecond], ["40-yard average speed (mph)", report.averageMph],
    ["Fastest marked interval average", report.fastest?.label ?? ""], ["Fastest interval average (ft/s)", report.fastest?.feetPerSecond ?? null], [],
    ["Mark", "Yards", "Video timestamp (s)", "Frame index (estimated)", "Elapsed since start (s)", "Mark status"],
    ...report.marks.map(mark => [mark.label, mark.yards, mark.timestampSeconds, mark.frame, mark.elapsedSeconds, mark.timestampSeconds == null ? "Not marked" : "Marked"]), [],
    ["Interval", "Duration (s)", "Average speed (ft/s)", "Average speed (mph)"],
    ...report.intervals.map(interval => [interval.label, interval.secs, interval.feetPerSecond, interval.mph]), [],
    ["Notes", report.notes], [], ["Timing and privacy limitations"], ...report.limitations.map(value => [value]),
  ];
  return "\ufeff" + rows.map(row => row.map(splitReportCsvCell).join(",")).join("\r\n") + "\r\n";
}

// Built-in PDF Helvetica is Latin-based. Keep readable substitutions instead of corrupt glyphs;
// CSV preserves the original Unicode labels and filenames losslessly.
function pdfText(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[–—]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[^\x20-\x7e\n]/g, "?");
}

/** Vector-text PDF: no screenshot, media frame, external asset, or video processing. */
export async function createSplitReportPdf(report: SplitReport): Promise<jsPDF> {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4", compress: true });
  pdf.setProperties({ title: report.title, author: "AIR AGENTS LLC", subject: report.status, creator: "Cone Drill Builder" });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const margin = 38;
  const contentWidth = width - margin * 2;
  let page = 0;
  let y = 0;
  const beginPage = () => {
    if (page++) pdf.addPage();
    pdf.setFillColor(8, 13, 18); pdf.rect(0, 0, width, 76, "F");
    pdf.setTextColor(170, 255, 0); pdf.setFont("helvetica", "bold"); pdf.setFontSize(10); pdf.text("CONE DRILL BUILDER / PERFORMANCE LAB", margin, 26);
    pdf.setTextColor(255, 255, 255); pdf.setFontSize(19); pdf.text("40-Yard Dash Split Report", margin, 53);
    pdf.setTextColor(92, 103, 116); pdf.setFont("helvetica", "normal"); pdf.setFontSize(8);
    pdf.text(`AIR AGENTS LLC | ${report.capturedAt} | Page ${page}`, margin, height - 22);
    y = 101;
  };
  const ensureRoom = (space: number) => { if (y + space > height - 46) beginPage(); };
  const paragraph = (value: string, size = 9, bold = false, spacing = 5) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size);
    const lines: string[] = pdf.splitTextToSize(pdfText(value), contentWidth);
    for (const line of lines) { ensureRoom(size * 1.4); pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor(39, 51, 64); pdf.text(line, margin, y); y += size * 1.4; }
    y += spacing;
  };
  const section = (label: string, following = 40) => { ensureRoom(30 + following); y += 8; paragraph(label, 11, true, 7); };
  const table = (headers: string[], rows: string[][], columnWidths: number[]) => {
    const header = () => {
      ensureRoom(44); pdf.setFillColor(234, 242, 225); pdf.rect(margin, y - 11, contentWidth, 24, "F");
      pdf.setFont("helvetica", "bold"); pdf.setFontSize(8); pdf.setTextColor(39, 51, 64);
      let x = margin + 7;
      headers.forEach((value, index) => { pdf.text(value, x, y + 3); x += columnWidths[index]; }); y += 28;
    };
    header();
    for (const row of rows) {
      if (y + 24 > height - 46) { beginPage(); header(); }
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(9); pdf.setTextColor(39, 51, 64);
      let x = margin + 7;
      row.forEach((value, index) => { pdf.text(pdfText(value), x, y); x += columnWidths[index]; });
      pdf.setDrawColor(225, 230, 235); pdf.line(margin, y + 8, width - margin, y + 8); y += 24;
    }
    y += 5;
  };
  const number = (value: number | null, digits = 3) => value == null ? "Not available" : value.toFixed(digits);
  beginPage();
  paragraph(report.status.toUpperCase(), 11, true);
  if (report.athlete) paragraph(`Athlete: ${report.athlete}`);
  if (report.team) paragraph(`Team: ${report.team}`);
  paragraph(`Source video filename: ${report.fileName || "Not supplied"}`);
  paragraph(`Playback: ${report.fps} fps | Timing grid: ${report.timingGridSeconds.toFixed(4)} s/frame (not guaranteed accuracy)`);
  section("RUN SUMMARY", 64);
  if (report.complete) {
    paragraph(`40-yard elapsed time: ${number(report.totalSeconds)} s`, 18, true);
    paragraph(`40-yard average: ${number(report.averageFeetPerSecond, 2)} ft/s / ${number(report.averageMph, 2)} mph`);
  } else paragraph("Partial report: a full 40-yard time and full-run average are not available.");
  if (report.fastest) paragraph(`Fastest marked interval average: ${pdfText(report.fastest.label)} / ${report.fastest.feetPerSecond.toFixed(2)} ft/s`);
  section("MARKED YARD LINES", 160);
  table(["Mark", "Yards", "Video time (s)", "Frame*", "Elapsed (s)"], report.marks.map(mark => [mark.label, String(mark.yards), mark.timestampSeconds == null ? "Not marked" : number(mark.timestampSeconds), mark.frame == null ? "-" : String(mark.frame), mark.elapsedSeconds == null ? "-" : number(mark.elapsedSeconds)]), [84, 48, 135, 92, 100]);
  paragraph("*Frame indexes are estimated from the selected playback fps.", 8);
  section("PERFORMANCE SPLITS", 64);
  table(["Interval (yd)", "Duration (s)", "Average ft/s", "Average mph"], report.intervals.map(interval => [interval.label.replace(/ yd$/, ""), interval.secs.toFixed(3), interval.feetPerSecond.toFixed(2), interval.mph.toFixed(2)]), [140, 125, 125, 125]);
  if (report.notes) { section("COACH / ATHLETE NOTES"); paragraph(report.notes); }
  section("TIMING AND PRIVACY LIMITATIONS", 50);
  report.limitations.forEach(value => paragraph(value, 8));
  if ([report.athlete, report.team, report.notes, report.fileName].some(value => /[^\x20-\x7e\n]/.test(value))) paragraph("PDF text uses Latin-compatible substitutions. Download CSV to preserve original Unicode text.", 8);
  return pdf;
}

export function downloadSplitReportBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

export async function exportSplitReport(report: SplitReport, format: SplitReportFormat): Promise<void> {
  if (format !== "csv" && format !== "pdf") throw new Error("Choose PDF or CSV export.");
  const filename = getSplitReportFilename(report, format);
  const blob = format === "csv" ? new Blob([splitReportToCsv(report)], { type: "text/csv;charset=utf-8" }) : (await createSplitReportPdf(report)).output("blob");
  downloadSplitReportBlob(blob, filename);
}
