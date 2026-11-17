import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ARCHITECTURE_AUDIENCES,
  getArchitectureReportingBasis,
  getAudienceKpis,
  type ArchitectureReportContext,
} from "@shared/architectureExports";
import { createDefaultPlatformPerformance } from "@shared/platformBlueprint";
import {
  exportArchitectureAudience,
  getArchitectureExportDimensions,
  getArchitectureReportFilename,
  getArchitectureReportFit,
  getArchitectureReportPages,
  sanitizeArchitectureReportFilename,
} from "./architectureAudienceExport";

const mocks = vi.hoisted(() => ({
  toCanvas: vi.fn(),
  pdfConstructor: vi.fn(),
  pdf: {
    internal: { pageSize: { getWidth: () => 841.89, getHeight: () => 595.28 } },
    setFillColor: vi.fn(), rect: vi.fn(), setFont: vi.fn(), setFontSize: vi.fn(),
    setTextColor: vi.fn(), text: vi.fn(), setDrawColor: vi.fn(), line: vi.fn(),
    roundedRect: vi.fn(), addImage: vi.fn(), addPage: vi.fn(), save: vi.fn(),
    setProperties: vi.fn(),
    splitTextToSize: vi.fn((text: string) => [text]),
  },
}));
vi.mock("html-to-image", () => ({ toCanvas: mocks.toCanvas }));
vi.mock("jspdf", () => ({
  jsPDF: class {
    constructor(options: unknown) { mocks.pdfConstructor(options); return mocks.pdf; }
  },
}));

function context(overrides: Partial<ArchitectureReportContext> = {}): ArchitectureReportContext {
  return {
    audience: "investor", view: "operate", selectedNodeId: "operations-command",
    selectedNodeTitle: "Operations Command", title: "Operations Architecture",
    stages: createDefaultPlatformPerformance(), dataMode: "planning",
    capturedAt: Date.UTC(2026, 10, 16, 20, 30), scorecardUpdatedAt: null,
    ...overrides,
  };
}

function fakeMap(width = 1200, height = 2400) {
  return { width, height, toDataURL: vi.fn(() => "data:image/png;base64,map") };
}

const node = { scrollWidth: 1200, scrollHeight: 2400, clientWidth: 1200, clientHeight: 2400 } as HTMLElement;

beforeEach(() => { vi.clearAllMocks(); });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("architecture audience contracts", () => {
  it("offers exactly three uniquely keyed, described, branded audiences", () => {
    expect(ARCHITECTURE_AUDIENCES.map(item => item.id)).toEqual(["investor", "coach", "operations"]);
    for (const preset of ARCHITECTURE_AUDIENCES) {
      expect(preset.label.length).toBeGreaterThan(0);
      expect(preset.description.length).toBeGreaterThan(0);
      expect(preset.color).toMatch(/^#[a-f0-9]{6}$/i);
    }
  });

  it.each([
    ["investor", ["paid-conversion", "revenue-retention", "distribution-partners"]],
    ["coach", ["assessment-completion", "benchmark-improvement", "team-activation", "feedback-response"]],
    ["operations", ["availability", "support-response", "interactive-ready", "revenue-retention"]],
  ] as const)("selects the exact %s KPI set without duplicates or fabricated dollars", (audience, keys) => {
    const stages = createDefaultPlatformPerformance();
    const selected = getAudienceKpis(stages, audience);
    expect(selected.map(kpi => kpi.key)).toEqual(keys);
    expect(new Set(selected.map(kpi => kpi.key)).size).toBe(selected.length);
    for (const kpi of selected) {
      const stage = stages.find(item => item.title === kpi.stageTitle)!;
      expect(kpi.accountableOwner).toBe(stage.accountableOwner);
      expect(kpi.actualLabel).toBe(stage.kpiTargets.find(item => item.key === kpi.key)?.actualLabel);
      expect(kpi.unit).not.toMatch(/dollar|usd|\$/i);
    }
  });

  it("uses supplied configured values, not default planning data", () => {
    const stages = createDefaultPlatformPerformance();
    const conversion = stages.find(stage => stage.id === 6)!.kpiTargets[0];
    Object.assign(conversion, { actualValue: 4, actualLabel: "4%", dataSource: "Admin review", progressPercent: 50, rawProgressPercent: 50, status: "off_track" });
    expect(getAudienceKpis(stages, "investor")[0]).toMatchObject({ actualValue: 4, actualLabel: "4%", dataSource: "Admin review", rawProgressPercent: 50 });
    expect(getAudienceKpis([], "investor")).toEqual([]);
    expect(getAudienceKpis(stages.filter(stage => stage.id !== 6), "investor").map(kpi => kpi.key)).toEqual(["distribution-partners"]);
  });

  it("labels planning and configured records without implying verified telemetry", () => {
    expect(getArchitectureReportingBasis("planning")).toMatchObject({ label: "Planning baseline", actualLabel: "Planning actual" });
    expect(getArchitectureReportingBasis("planning").description).toContain("not verified telemetry");
    expect(getArchitectureReportingBasis("configured")).toMatchObject({ label: "Configured scorecard", actualLabel: "Configured actual" });
    expect(getArchitectureReportingBasis("configured").description).toContain("not independently verified telemetry");
  });
});

describe("safe report layout helpers", () => {
  it("makes bounded portable filenames without path separators, reserved names, or markup", () => {
    expect(sanitizeArchitectureReportFilename("../../Q1: <Growth> / \"Café\" \\pipeline\n")).toBe("q1-growth-cafe-pipeline");
    expect(sanitizeArchitectureReportFilename("../???")).toBe("architecture");
    expect(sanitizeArchitectureReportFilename("x".repeat(200))).toHaveLength(72);
    expect(getArchitectureReportFilename(context(), "pdf")).toBe("cone-drill-builder-investor-operate-operations-command-2026-11-16.pdf");
    expect(getArchitectureReportFilename(context({ view: "../../flow?bad", selectedNodeId: "../../<node>.pdf", capturedAt: NaN }), "png"))
      .toBe("cone-drill-builder-investor-flow-bad-node-pdf-undated.png");
  });

  it("centers proportional portrait, landscape, and square maps without cropping", () => {
    expect(getArchitectureReportFit(1200, 2400, 600, 300)).toEqual({ x: 225, y: 0, width: 150, height: 300, scale: 0.125 });
    expect(getArchitectureReportFit(2400, 1200, 600, 600)).toEqual({ x: 0, y: 150, width: 600, height: 300, scale: 0.25 });
    expect(getArchitectureReportFit(500, 500, 600, 400)).toEqual({ x: 100, y: 0, width: 400, height: 400, scale: 0.8 });
    expect(() => getArchitectureReportFit(0, 20, 600, 400)).toThrow();
    expect(() => getArchitectureReportFit(Infinity, 20, 600, 400)).toThrow();
  });

  it.each([[1200, 720], [1600, 2400], [8000, 4500], [390, 16000], [100000, 500000]])("enforces the true 4400 edge and 8 megapixel cap for %s x %s", (width, height) => {
    const result = getArchitectureExportDimensions(width, height);
    expect(Math.max(result.width, result.height)).toBeLessThanOrEqual(4400);
    expect(result.width * result.height).toBeLessThanOrEqual(8_000_000);
    expect(result.width / result.height).toBeCloseTo(width / height, 2);
  });

  it("has precisely the cover/map/KPI page order", () => {
    expect(getArchitectureReportPages()).toEqual(["cover", "map", "kpis"]);
  });
});

describe("audience export rendering", () => {
  it("builds exactly three branded PDF pages, fits the full map and labels planning truthfully", async () => {
    const map = fakeMap();
    mocks.toCanvas.mockResolvedValue(map);
    vi.stubGlobal("document", { fonts: { ready: Promise.resolve() } });
    await exportArchitectureAudience(node, "pdf", context());
    expect(mocks.pdfConstructor).toHaveBeenCalledWith({ orientation: "landscape", unit: "pt", format: "a4", compress: true });
    expect(mocks.pdf.addPage).toHaveBeenCalledTimes(2);
    expect(mocks.pdf.addImage).toHaveBeenCalledTimes(1);
    const image = mocks.pdf.addImage.mock.calls[0];
    const [, format, x, y, width, height] = image;
    expect(format).toBe("PNG");
    expect(width / height).toBeCloseTo(0.5);
    expect(x).toBeGreaterThanOrEqual(40);
    expect(y).toBeGreaterThanOrEqual(127);
    expect(y + height).toBeLessThanOrEqual(595.28 - 88);
    const text = JSON.stringify(mocks.pdf.text.mock.calls);
    for (const value of ["CONE DRILL BUILDER", "AIR AGENTS LLC", "Copyright 2026", "Operations Command", "operate", "not verified telemetry", "Planning actual", "6.2%", ">= 8%", "On track", "Off track", "78% of target", "Higher is better", "Source: Planning baseline", "Cadence: Monthly", "Accountable owner: Growth & Revenue Lead", "2026-11-16 20:30 UTC", "Not recorded"]) {
      expect(text).toContain(value);
    }
    expect(text).not.toContain("$");
    expect(mocks.pdf.save).toHaveBeenCalledWith(getArchitectureReportFilename(context(), "pdf"));
    expect(map.width).toBe(1);
    expect(map.height).toBe(1);
  });

  it("reports configured scorecard sources, timestamps and lower-is-better metrics without asserting telemetry verification", async () => {
    mocks.toCanvas.mockResolvedValue(fakeMap());
    vi.stubGlobal("document", { fonts: { ready: Promise.resolve() } });
    const report = context({ audience: "operations", dataMode: "configured", scorecardUpdatedAt: Date.UTC(2026, 10, 15, 12) });
    report.stages.find(stage => stage.id === 7)!.kpiTargets[0].dataSource = "Weekly admin review";
    await exportArchitectureAudience(node, "pdf", report);
    const text = JSON.stringify(mocks.pdf.text.mock.calls);
    expect(text).toContain("Configured actual");
    expect(text).toContain("not independently verified telemetry");
    expect(text).toContain("Weekly admin review");
    expect(text).toContain("2026-11-15 12:00 UTC");
    expect(text).toContain("Lower is better");
    expect(text).toContain("<= 1 business days");
    expect(text).toContain("Platform availability");
    expect(text).not.toContain("Free-to-paid conversion");
  });

  it("awaits fonts and bounds the capture raster even when the source is extremely long", async () => {
    let finishFonts!: () => void;
    const ready = new Promise<void>(resolve => { finishFonts = resolve; });
    vi.stubGlobal("document", { fonts: { ready } });
    mocks.toCanvas.mockResolvedValue(fakeMap(107, 4400));
    const promise = exportArchitectureAudience({ scrollWidth: 390, scrollHeight: 16000, clientWidth: 390, clientHeight: 700 } as HTMLElement, "pdf", context());
    expect(mocks.toCanvas).not.toHaveBeenCalled();
    finishFonts();
    await promise;
    const options = mocks.toCanvas.mock.calls[0][1];
    expect(options).toMatchObject({ width: 390, height: 16000, pixelRatio: 1, skipFonts: true, canvasHeight: 4400 });
    expect(options.canvasWidth).toBeLessThanOrEqual(4400);
    expect(options.fontEmbedCSS).toContain("Arial, Helvetica, sans-serif !important");
    expect(options.style).toMatchObject({ transform: "none", overflow: "visible" });
  });

  it("freezes the supplied scorecard before capture completes", async () => {
    const report = context();
    let finishCapture!: (value: ReturnType<typeof fakeMap>) => void;
    mocks.toCanvas.mockReturnValue(new Promise(resolve => { finishCapture = resolve; }));
    vi.stubGlobal("document", {});
    const pending = exportArchitectureAudience(node, "pdf", report);
    await vi.waitFor(() => expect(mocks.toCanvas).toHaveBeenCalled());
    report.stages.find(stage => stage.id === 6)!.kpiTargets[0].actualLabel = "MUTATED INPUT";
    finishCapture(fakeMap());
    await pending;
    expect(JSON.stringify(mocks.pdf.text.mock.calls)).not.toContain("MUTATED INPUT");
  });

  it("releases the pixel buffer on PDF failure", async () => {
    const map = fakeMap();
    mocks.toCanvas.mockResolvedValue(map);
    mocks.pdf.save.mockImplementationOnce(() => { throw new Error("Download failed"); });
    vi.stubGlobal("document", {});
    await expect(exportArchitectureAudience(node, "pdf", context())).rejects.toThrow("Download failed");
    expect(map.width).toBe(1);
    expect(map.height).toBe(1);
  });

  it("composes a bounded PNG with branded header, full map and exact coach KPI metadata", async () => {
    vi.useFakeTimers();
    const map = fakeMap(390, 4400);
    mocks.toCanvas.mockResolvedValue(map);
    const ctx = {
      font: "", fillStyle: "", scale: vi.fn(), fillRect: vi.fn(),
      fillText: vi.fn(), drawImage: vi.fn(), measureText: (value: string) => ({ width: value.length * 10 }),
    };
    const canvases: Array<{ width: number; height: number; getContext: () => typeof ctx; toBlob: (cb: (blob: Blob) => void) => void }> = [];
    const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    const document = {
      fonts: { ready: Promise.resolve() }, body: { appendChild: vi.fn() },
      createElement: vi.fn((tag: string) => {
        if (tag === "a") return link;
        const canvas = { width: 0, height: 0, getContext: () => ctx, toBlob: (cb: (blob: Blob) => void) => cb(new Blob(["png"])) };
        canvases.push(canvas);
        return canvas;
      }),
    };
    const createObjectURL = vi.fn(() => "blob:report");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal("document", document);
    vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
    const report = context({ audience: "coach" });
    let encodedDimensions = { width: 0, height: 0 };
    document.createElement.mockImplementation((tag: string) => {
      if (tag === "a") return link;
      const canvas = {
        width: 0, height: 0, getContext: () => ctx,
        toBlob: (cb: (blob: Blob) => void) => { encodedDimensions = { width: canvas.width, height: canvas.height }; cb(new Blob(["png"])); },
      };
      canvases.push(canvas);
      return canvas;
    });
    await exportArchitectureAudience(node, "png", report);
    expect(Math.max(encodedDimensions.width, encodedDimensions.height)).toBeLessThanOrEqual(4400);
    expect(encodedDimensions.width * encodedDimensions.height).toBeLessThanOrEqual(8_000_000);
    const texts = JSON.stringify(ctx.fillText.mock.calls);
    for (const value of ["CONE DRILL BUILDER", "AIR AGENTS LLC", "COACH / KPI SUMMARY", "Assessment plan completion", "8-week benchmark improvement", "Team-member activation", "Coach feedback response", "Planning actual:", "42%", "Target:", "50%", "Lower is better", "Source: Planning baseline", "Cadence: Cohort", "Accountable owner:", "Copyright 2026"]) expect(texts).toContain(value);
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    expect(mocks.pdfConstructor).not.toHaveBeenCalled();
    expect(link.click).toHaveBeenCalledTimes(1);
    expect(link.download).toBe(getArchitectureReportFilename(report, "png"));
    expect(link.remove).toHaveBeenCalledTimes(1);
    await vi.runAllTimersAsync();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:report");
    expect(map.width).toBe(1);
    expect(canvases.at(-1)?.width).toBe(1);
  });
});
