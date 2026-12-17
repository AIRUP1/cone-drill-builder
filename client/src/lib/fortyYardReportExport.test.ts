import { inflateSync } from "node:zlib";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FortyYardReportControls from "../components/FortyYardReportControls";
import { FPS_CHOICES, MPH_PER_FPS, type FortyMarks } from "./fortyYardAnalyzer";
import {
  buildSplitReport,
  createSplitReportPdf,
  downloadSplitReportBlob,
  exportSplitReport,
  getSplitReportFilename,
  SPLIT_REPORT_LIMITATIONS,
  splitReportCsvCell,
  splitReportToCsv,
  type SplitReportInput,
} from "./fortyYardReportExport";

const CAPTURED_AT = "2026-12-17T15:04:18.123Z";

function input(overrides: Partial<SplitReportInput> = {}): SplitReportInput {
  return {
    marks: { start: 2, y10: 3.5, y20: 4.5, y30: 5.25, finish: 6 },
    fps: 60,
    fileName: "dash.mp4",
    athlete: "Ada Runner",
    team: "Training Group",
    notes: "Dry track",
    capturedAt: new Date(CAPTURED_AT),
    ...overrides,
  };
}

// Inspect actual jsPDF content streams, not a mocked document or screenshot.
function pdfContentStreams(bytes: Buffer): string[] {
  const source = bytes.toString("latin1");
  return [...source.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].map(
    match => inflateSync(Buffer.from(match[1], "latin1")).toString("latin1")
  );
}

function downloadHarness() {
  vi.useFakeTimers();
  const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
  const appendChild = vi.fn();
  const createElement = vi.fn(() => link);
  vi.stubGlobal("document", { createElement, body: { appendChild } });
  const createUrl = vi
    .spyOn(URL, "createObjectURL")
    .mockReturnValue("blob:unit-test");
  const revokeUrl = vi
    .spyOn(URL, "revokeObjectURL")
    .mockImplementation(() => {});
  return { link, appendChild, createElement, createUrl, revokeUrl };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("buildSplitReport captures the selected timing values", () => {
  it("builds a complete report from elapsed times, not absolute video timestamps", () => {
    const report = buildSplitReport(input());
    expect(report).toMatchObject({
      title: "40-Yard Dash Performance Split Report",
      capturedAt: CAPTURED_AT,
      status: "Complete 40-yard run",
      complete: true,
      fps: 60,
      totalSeconds: 4,
      averageFeetPerSecond: 30,
      averageMph: 30 * MPH_PER_FPS,
    });
    expect(report.timingGridSeconds).toBe(1 / 60);
    expect(report.marks).toEqual([
      {
        label: "Start",
        yards: 0,
        timestampSeconds: 2,
        frame: 120,
        elapsedSeconds: 0,
      },
      {
        label: "10 yd",
        yards: 10,
        timestampSeconds: 3.5,
        frame: 210,
        elapsedSeconds: 1.5,
      },
      {
        label: "20 yd",
        yards: 20,
        timestampSeconds: 4.5,
        frame: 270,
        elapsedSeconds: 2.5,
      },
      {
        label: "30 yd",
        yards: 30,
        timestampSeconds: 5.25,
        frame: 315,
        elapsedSeconds: 3.25,
      },
      {
        label: "Finish",
        yards: 40,
        timestampSeconds: 6,
        frame: 360,
        elapsedSeconds: 4,
      },
    ]);
    const expected = [
      ["0–10 yd", 1.5, 20],
      ["10–20 yd", 1, 30],
      ["20–30 yd", 0.75, 40],
      ["30–40 yd", 0.75, 40],
    ] as const;
    expect(report.intervals).toHaveLength(4);
    expected.forEach(([label, secs, feetPerSecond], index) => {
      expect(report.intervals[index]).toEqual({
        label,
        secs,
        feetPerSecond,
        mph: feetPerSecond * MPH_PER_FPS,
      });
    });
    // Equal fastest averages select the first interval, and the report copies it.
    expect(report.fastest).toEqual(report.intervals[2]);
    expect(report.fastest).not.toBe(report.intervals[2]);
    expect(report.limitations).toEqual(SPLIT_REPORT_LIMITATIONS);
    expect(report.limitations).not.toBe(SPLIT_REPORT_LIMITATIONS);
  });

  it.each([
    ["complete", { start: 0, y20: 2, finish: 4 }],
    ["partial", { start: 0, y20: 2 }],
  ] satisfies [string, FortyMarks][])(
    "keeps a %s snapshot independent of later input edits and date mutation",
    (_name, marks) => {
      const source = input({ marks });
      const report = buildSplitReport(source);
      const csvAtClick = splitReportToCsv(report);
      source.marks.start = 100;
      source.marks.y20 = 101;
      source.marks.finish = 102;
      source.fps = 240;
      source.fileName = "later.mp4";
      source.athlete = "Later Athlete";
      source.team = "Later Team";
      source.notes = "Edited after export";
      source.capturedAt!.setUTCFullYear(2030);
      expect(splitReportToCsv(report)).toBe(csvAtClick);
      expect(report.capturedAt).toBe(CAPTURED_AT);
      expect(report.marks[0].timestampSeconds).toBe(0);
      expect(report.fps).toBe(60);
      expect(report.complete).toBe(_name === "complete");
    }
  );

  it("accepts frozen inputs without mutating them", () => {
    const source = Object.freeze(
      input({ marks: Object.freeze({ start: 0, finish: 5 }) })
    );
    expect(buildSplitReport(source).totalSeconds).toBe(5);
    expect(source.marks).toEqual({ start: 0, finish: 5 });
  });

  it.each(FPS_CHOICES)(
    "accepts supported %s fps and estimates frames without snapping mark times",
    fps => {
      const report = buildSplitReport(
        input({ marks: { start: 0.012, finish: 5.003 }, fps })
      );
      expect(report.fps).toBe(fps);
      expect(report.timingGridSeconds).toBe(1 / fps);
      expect(report.marks[0].frame).toBe(Math.round(0.012 * fps));
      expect(report.marks[4].frame).toBe(Math.round(5.003 * fps));
      expect(report.marks[4].timestampSeconds).toBe(5.003);
      expect(report.totalSeconds).toBeCloseTo(4.991);
    }
  );

  it("uses the current timestamp once when none is supplied", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(CAPTURED_AT));
    const report = buildSplitReport(input({ capturedAt: undefined }));
    vi.advanceTimersByTime(60_000);
    expect(report.capturedAt).toBe(CAPTURED_AT);
  });

  it("bridges missing yard lines with actual longer distances in a complete run", () => {
    const report = buildSplitReport(
      input({ marks: { start: 1, y10: 2.5, finish: 5.5 } })
    );
    expect(report.totalSeconds).toBe(4.5);
    expect(report.intervals).toEqual([
      { label: "0–10 yd", secs: 1.5, feetPerSecond: 20, mph: 20 * MPH_PER_FPS },
      { label: "10–40 yd", secs: 3, feetPerSecond: 30, mph: 30 * MPH_PER_FPS },
    ]);
    expect(
      report.marks
        .filter(mark => mark.timestampSeconds == null)
        .map(mark => mark.label)
    ).toEqual(["20 yd", "30 yd"]);
    expect(splitReportToCsv(report)).toContain('"10–40 yd","3","30",');
    expect(splitReportToCsv(report)).not.toContain('"10–20 yd",');
  });

  it("exports one whole forty-yard interval when only Start and Finish exist", () => {
    const report = buildSplitReport(input({ marks: { start: 0, finish: 5 } }));
    expect(report.complete).toBe(true);
    expect(report.averageFeetPerSecond).toBe(24);
    expect(report.intervals).toEqual([
      { label: "0–40 yd", secs: 5, feetPerSecond: 24, mph: 24 * MPH_PER_FPS },
    ]);
  });

  it("exports a partial longer interval without fabricating full-run totals or missing marks", () => {
    const report = buildSplitReport(input({ marks: { start: 0, y20: 2 } }));
    expect(report).toMatchObject({
      complete: false,
      status: "Partial run - finish not marked",
      totalSeconds: null,
      averageFeetPerSecond: null,
      averageMph: null,
    });
    expect(report.intervals).toEqual([
      { label: "0–20 yd", secs: 2, feetPerSecond: 30, mph: 30 * MPH_PER_FPS },
    ]);
    expect(report.fastest).toEqual(report.intervals[0]);
    expect(report.marks.filter(mark => mark.timestampSeconds == null)).toEqual([
      {
        label: "10 yd",
        yards: 10,
        timestampSeconds: null,
        frame: null,
        elapsedSeconds: null,
      },
      {
        label: "30 yd",
        yards: 30,
        timestampSeconds: null,
        frame: null,
        elapsedSeconds: null,
      },
      {
        label: "Finish",
        yards: 40,
        timestampSeconds: null,
        frame: null,
        elapsedSeconds: null,
      },
    ]);
    const csv = splitReportToCsv(report);
    for (const label of [
      "40-yard elapsed time (s)",
      "40-yard average speed (ft/s)",
      "40-yard average speed (mph)",
    ])
      expect(csv).toContain(`"${label}",""\r\n`);
    expect(csv).toContain('"Finish","40","","","","Not marked"\r\n');
    expect(csv).not.toContain("Complete 40-yard run");
    expect(csv).not.toMatch(/NaN|Infinity/);
  });

  it("cleans optional metadata, limits length, and strips both local path separators", () => {
    const report = buildSplitReport(
      input({
        fileName: "C:\\private\\nested/final\u0000.mp4",
        athlete: `  José\u0000\u007f ${"A".repeat(100)}  `,
        team: "T".repeat(90),
        notes: `\u0001Line one\nLine two\t${"N".repeat(400)}`,
      })
    );
    expect(report.fileName).toBe("final.mp4");
    expect(report.athlete).toHaveLength(80);
    expect(report.athlete).toMatch(/^José A/);
    expect(report.team).toHaveLength(80);
    expect(report.notes).toHaveLength(300);
    expect(report.notes).toMatch(/^Line one\nLine two\t/);
    expect(
      buildSplitReport(input({ fileName: "x".repeat(170) })).fileName
    ).toHaveLength(160);
    const empty = buildSplitReport(
      input({
        athlete: undefined,
        team: undefined,
        notes: undefined,
        fileName: "",
      })
    );
    expect([empty.athlete, empty.team, empty.notes, empty.fileName]).toEqual([
      "",
      "",
      "",
      "",
    ]);
  });
});

describe("report validation", () => {
  it.each([
    ["no marks", {}],
    ["Start alone", { start: 0 }],
    ["Finish alone", { finish: 5 }],
    ["a yard line alone", { y20: 2 }],
    ["multiple ordered marks without Start", { y10: 1, y20: 2, finish: 5 }],
  ] satisfies [string, FortyMarks][])(
    "requires Start and at least one interval: %s",
    (_name, marks) => {
      expect(() => buildSplitReport(input({ marks }))).toThrow(
        "Mark Start and at least one later yard line"
      );
    }
  );

  it.each([0, -30, 29.97, 59.94, 61, NaN, Infinity, -Infinity])(
    "rejects unsupported fps %s",
    fps => {
      expect(() => buildSplitReport(input({ fps }))).toThrow(
        "Choose a supported playback fps"
      );
    }
  );

  it.each([
    ["Finish before Start", { start: 5, finish: 1 }],
    ["equal Start and Finish", { start: 0, finish: 0 }],
    ["reversed intermediates", { start: 0, y10: 2, y20: 1, finish: 5 }],
    ["equal intermediates", { start: 0, y10: 1, y20: 1, finish: 5 }],
    ["reversal across missing marks", { start: 0, y10: 3, y30: 2, finish: 5 }],
    ["negative timestamp", { start: -1, finish: 5 }],
    ["NaN Start", { start: NaN, finish: 5 }],
    ["NaN intermediate", { start: 0, y20: NaN, finish: 5 }],
    ["NaN Finish", { start: 0, finish: NaN }],
    ["infinite intermediate", { start: 0, y20: Infinity, finish: 5 }],
    ["infinite Finish", { start: 0, finish: Infinity }],
    ["negative infinite Start", { start: -Infinity, finish: 5 }],
  ] satisfies [string, FortyMarks][])(
    "rejects invalid timing rather than exporting misleading values: %s",
    (_name, marks) => {
      expect(() => buildSplitReport(input({ marks }))).toThrow(
        "Correct the mark order before exporting"
      );
    }
  );

  it.each([
    ["complete", { start: 0, finish: Number.MIN_VALUE }],
    ["partial", { start: 0, y10: Number.MIN_VALUE }],
  ] satisfies [string, FortyMarks][])(
    "rejects non-finite derived speeds even when %s timestamps are finite and ordered",
    (_name, marks) => {
      expect(() => buildSplitReport(input({ marks }))).toThrow(
        "The split values cannot be exported"
      );
    }
  );

  it("rejects an invalid capture date", () => {
    expect(() =>
      buildSplitReport(input({ capturedAt: new Date("invalid") }))
    ).toThrow("The report timestamp is invalid");
  });
});

describe("CSV serialization and safe filenames", () => {
  it.each([
    [null, '""'],
    [0, '"0"'],
    [-2.5, '"-2.5"'],
    [NaN, '""'],
    [Infinity, '""'],
    [-Infinity, '""'],
    ["", '""'],
    ["José 李 🚀", '"José 李 🚀"'],
    ['a,"quoted"\r\nnext line', '"a,""quoted""\r\nnext line"'],
    ["plain - safe", '"plain - safe"'],
  ] satisfies [string | number | null, string][])(
    "quotes CSV cell %j without losing its data",
    (value, expected) => {
      expect(splitReportCsvCell(value)).toBe(expected);
    }
  );

  it.each([
    "=SUM(1,2)",
    "+cmd|' /C calc'!A0",
    "-2.5",
    "@SUM(A1:A2)",
    "  =1+1",
    "\t+1+1",
    "\r\n-1+1",
    "\u0000@formula",
    "\ufeff=1",
  ])("neutralizes a formula trigger in untrusted text %j", value => {
    expect(splitReportCsvCell(value)).toBe(`"'${value.replace(/"/g, '""')}"`);
  });

  it("writes UTF-8 BOM, CRLF rows, original Unicode, multiline quoted notes, and limitations", async () => {
    const report = buildSplitReport(
      input({
        athlete: 'José, "李" 🚀',
        team: '=HYPERLINK("https://example.invalid")',
        fileName: "/private/比赛,clip.mp4",
        notes: 'First line\r\nSecond, "quoted" line',
      })
    );
    const csv = splitReportToCsv(report);
    expect(csv.startsWith("\ufeff")).toBe(true);
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(csv).toContain('"Athlete","José, ""李"" 🚀"\r\n');
    expect(csv).toContain(
      '"Team","\'=HYPERLINK(""https://example.invalid"")"\r\n'
    );
    expect(csv).toContain('"Source video filename","比赛,clip.mp4"\r\n');
    expect(csv).toContain(
      '"Notes","First line\r\nSecond, ""quoted"" line"\r\n'
    );
    expect(csv).not.toContain("/private/");
    expect(csv).toContain('"40-yard elapsed time (s)","4"\r\n');
    expect(csv).toContain('"Start","0","2","120","0","Marked"\r\n');
    expect(csv).toContain('"Copyright","AIR AGENTS LLC"\r\n');
    for (const limitation of SPLIT_REPORT_LIMITATIONS)
      expect(csv).toContain(`"${limitation}"\r\n`);
    const bytes = Buffer.from(
      await new Blob([csv], { type: "text/csv;charset=utf-8" }).arrayBuffer()
    );
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.toString("utf8")).toBe(csv);
  });

  it("neutralizes formula-like source filenames and notes in the full report", () => {
    const csv = splitReportToCsv(
      buildSplitReport(
        input({
          fileName: "=1+1.mp4",
          athlete: "+Runner",
          team: "@Team",
          notes: "-Coach note",
        })
      )
    );
    expect(csv).toContain('"Source video filename","\'=1+1.mp4"\r\n');
    expect(csv).toContain('"Athlete","\'+Runner"\r\n');
    expect(csv).toContain('"Team","\'@Team"\r\n');
    expect(csv).toContain('"Notes","\'-Coach note"\r\n');
  });

  it.each(["csv", "pdf"] as const)(
    "generates a deterministic safe %s filename without local paths",
    format => {
      const report = buildSplitReport(
        input({
          athlete: "  José / Runner: 李  ",
          fileName: "C:\\private\\dash.mp4",
        })
      );
      expect(getSplitReportFilename(report, format)).toBe(
        `cone-drill-40-yard-splits-jose-runner-2026-12-17T15-04-18-123Z.${format}`
      );
      expect(
        getSplitReportFilename(
          buildSplitReport(input({ athlete: "李 🚀" })),
          format
        )
      ).toBe(`cone-drill-40-yard-splits-2026-12-17T15-04-18-123Z.${format}`);
      expect(
        getSplitReportFilename(
          buildSplitReport(input({ athlete: "A".repeat(80) })),
          format
        )
      ).toContain(`-${"a".repeat(50)}-2026`);
    }
  );
});

describe("real jsPDF vector output", () => {
  it("produces real PDF Blob bytes, branding, complete summary, and actual split labels", async () => {
    const report = buildSplitReport(
      input({ marks: { start: 1, y10: 2.5, finish: 5.5 } })
    );
    const pdf = await createSplitReportPdf(report);
    const blob = pdf.output("blob");
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("application/pdf");
    expect(blob.size).toBeGreaterThan(1000);
    const bytes = Buffer.from(await blob.arrayBuffer());
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(bytes.toString("latin1").trimEnd()).toMatch(/%%EOF$/);
    expect(bytes.toString("latin1")).toContain(
      "/Title (40-Yard Dash Performance Split Report)"
    );
    const contents = pdfContentStreams(bytes).join("\n");
    expect(contents).toContain("CONE DRILL BUILDER / PERFORMANCE LAB");
    expect(contents).toContain("AIR AGENTS LLC");
    expect(contents).toContain(CAPTURED_AT);
    expect(contents).toContain("COMPLETE 40-YARD RUN");
    expect(contents).toContain("40-yard elapsed time: 4.500 s");
    expect(contents).toContain("(10-40)");
    expect(contents).toContain("Not marked");
    expect(contents).toContain("not official, laser, or certified timing");
    expect(contents).not.toContain("(10-20)");
  });

  it("withholds full forty-yard totals in a partial PDF while showing the marked interval", async () => {
    const report = buildSplitReport(input({ marks: { start: 0, y20: 2 } }));
    const pdf = await createSplitReportPdf(report);
    const contents = pdfContentStreams(
      Buffer.from(await pdf.output("blob").arrayBuffer())
    ).join("\n");
    expect(contents).toContain("PARTIAL RUN - FINISH NOT MARKED");
    expect(contents).toContain("Partial report: a full 40-yard time");
    expect(contents).toContain("(0-20)");
    expect(contents).toContain("Not marked");
    expect(contents).not.toContain("40-yard elapsed time:");
    expect(contents).not.toContain("40-yard average:");
    expect(contents).not.toMatch(/NaN|Infinity/);
  });

  it("paginates allowed multiline notes with branding and numbered footers on every real PDF page", async () => {
    const notes = Array(100).fill("N").join("\n");
    const pdf = await createSplitReportPdf(buildSplitReport(input({ notes })));
    const bytes = Buffer.from(await pdf.output("blob").arrayBuffer());
    const pages = pdf.getNumberOfPages();
    expect(pages).toBeGreaterThan(2);
    expect(bytes.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(
      pages
    );
    const streams = pdfContentStreams(bytes);
    expect(streams).toHaveLength(pages);
    streams.forEach((stream, index) => {
      expect(stream).toContain("CONE DRILL BUILDER / PERFORMANCE LAB");
      expect(stream).toContain(`Page ${index + 1}`);
    });
    const contents = streams.join("\n");
    expect(contents.match(/\(N\) Tj/g)).toHaveLength(100);
    expect(contents).toContain("TIMING AND PRIVACY LIMITATIONS");
    expect(contents).toContain("The video is not included or uploaded");
  });

  it("uses readable Latin substitutions and discloses the Unicode-preserving CSV alternative", async () => {
    const report = buildSplitReport(
      input({ athlete: "José 李", notes: "Coach’s note — steady" })
    );
    const pdf = await createSplitReportPdf(report);
    const contents = pdfContentStreams(
      Buffer.from(await pdf.output("blob").arrayBuffer())
    ).join("\n");
    expect(contents).toContain("Athlete: Jose ?");
    expect(contents).toContain("Coach's note - steady");
    expect(contents).toContain("PDF text uses Latin-compatible substitutions");
    expect(splitReportToCsv(report)).toContain("José 李");
    expect(splitReportToCsv(report)).toContain("Coach’s note — steady");
  });
});

describe("download orchestration with an inert document stub (no browser)", () => {
  it.each(["csv", "pdf"] as const)(
    "exports %s as a real Blob and revokes its temporary URL after the click",
    async format => {
      const { link, appendChild, createElement, createUrl, revokeUrl } =
        downloadHarness();
      const report = buildSplitReport(input());
      await exportSplitReport(report, format);
      expect(createUrl).toHaveBeenCalledTimes(1);
      const blob = createUrl.mock.calls[0][0] as Blob;
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe(
        format === "csv" ? "text/csv;charset=utf-8" : "application/pdf"
      );
      if (format === "csv")
        expect(Buffer.from(await blob.arrayBuffer()).toString("utf8")).toBe(
          splitReportToCsv(report)
        );
      else
        expect(
          Buffer.from(await blob.arrayBuffer())
            .subarray(0, 5)
            .toString()
        ).toBe("%PDF-");
      expect(createElement).toHaveBeenCalledWith("a");
      expect(appendChild).toHaveBeenCalledWith(link);
      expect(link.href).toBe("blob:unit-test");
      expect(link.download).toBe(getSplitReportFilename(report, format));
      expect(link.click).toHaveBeenCalledTimes(1);
      expect(link.remove).toHaveBeenCalledTimes(1);
      expect(revokeUrl).not.toHaveBeenCalled();
      vi.advanceTimersByTime(999);
      expect(revokeUrl).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(revokeUrl).toHaveBeenCalledTimes(1);
      expect(revokeUrl).toHaveBeenCalledWith("blob:unit-test");
      expect(vi.getTimerCount()).toBe(0);
    }
  );

  it("removes the link and schedules URL cleanup even if the click throws", () => {
    const { link, revokeUrl } = downloadHarness();
    link.click.mockImplementation(() => {
      throw new Error("click failed");
    });
    expect(() =>
      downloadSplitReportBlob(new Blob(["report"]), "report.csv")
    ).toThrow("click failed");
    expect(link.remove).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(revokeUrl).toHaveBeenCalledTimes(1);
    expect(revokeUrl).toHaveBeenCalledWith("blob:unit-test");
  });

  it("rejects an unsupported runtime export format before creating a download", async () => {
    const { createUrl, createElement } = downloadHarness();
    // Deliberately bypass TypeScript to test validation at the runtime boundary.
    // @ts-expect-error invalid format is intentional
    await expect(
      exportSplitReport(buildSplitReport(input()), "xlsx")
    ).rejects.toThrow("Choose PDF or CSV export");
    expect(createUrl).not.toHaveBeenCalled();
    expect(createElement).not.toHaveBeenCalled();
  });
});

function renderControls(marks: FortyMarks, enabled = true, fps = 60) {
  return renderToStaticMarkup(
    React.createElement(FortyYardReportControls, {
      marks,
      enabled,
      fps,
      fileName: "dash.mp4",
    })
  );
}

function expectDownloadButtons(html: string, disabled: boolean) {
  const buttons = html.match(/<button\b[^>]*>[\s\S]*?<\/button>/g) ?? [];
  expect(buttons).toHaveLength(2);
  for (const label of ["Download PDF", "Download CSV"]) {
    const button = buttons.find(markup =>
      markup.replace(/<[^>]+>/g, "").includes(label)
    );
    expect(button, label).toBeDefined();
    expect(button!.includes('disabled=""'), label).toBe(disabled);
  }
}

describe("report controls SSR eligibility", () => {
  beforeEach(() => {
    // Vitest's existing Node config transforms component JSX in classic mode.
    vi.stubGlobal("React", React);
  });

  it.each([
    ["empty marks", {}, "Mark Start and at least one later yard line"],
    [
      "Start alone",
      { start: 0 },
      "Mark Start and at least one later yard line",
    ],
    [
      "ordered marks without Start",
      { y10: 1, finish: 5 },
      "Mark Start and at least one later yard line",
    ],
    ["invalid order", { start: 0, y10: 2, y20: 1 }, "Correct the mark order"],
    ["equal timestamps", { start: 0, finish: 0 }, "Correct the mark order"],
    [
      "non-finite timestamp",
      { start: 0, finish: Infinity },
      "Correct the mark order",
    ],
  ] satisfies [string, FortyMarks, string][])(
    "disables both downloads for %s",
    (_name, marks, explanation) => {
      const html = renderControls(marks);
      expectDownloadButtons(html, true);
      expect(html).toContain(explanation);
    }
  );

  it("disables valid exports while playback setup or fps estimation is not ready", () => {
    const html = renderControls({ start: 0, finish: 5 }, false);
    expectDownloadButtons(html, true);
    expect(html).toContain(
      "Wait for playback setup or fps estimation to finish"
    );
  });

  it.each([
    [
      "partial",
      { start: 0, y20: 2 },
      "Partial run: the report includes available splits only",
    ],
    [
      "complete",
      { start: 0, finish: 5 },
      "Complete run: exports include the 40-yard summary",
    ],
  ] satisfies [string, FortyMarks, string][])(
    "allows a valid %s report without requiring all intermediate marks",
    (_name, marks, explanation) => {
      const html = renderControls(marks);
      expectDownloadButtons(html, false);
      expect(html).toContain(explanation);
      expect(html).toContain('aria-label="Export performance split report"');
      expect(html).toContain('maxLength="80"');
      expect(html).toContain('maxLength="300"');
      expect(html).toContain("CSV preserves original Unicode text");
      expect(html).toContain("not official or certified");
      expect(html).not.toContain('role="alert"');
    }
  );
});

describe("numeric export eligibility regressions", () => {
  beforeEach(() => vi.stubGlobal("React", React));
  it("disables downloads for unsupported fps and the report builder rejects it", () => {
    expectDownloadButtons(renderControls({ start: 0, finish: 5 }, true, 0), true);
    expect(() => buildSplitReport(input({ marks: { start: 0, finish: 5 }, fps: 0 }))).toThrow("Choose a supported playback fps");
  });
  it("disables downloads for an overflowing interval average", () => {
    const marks = { start: 0, y10: Number.MIN_VALUE };
    expectDownloadButtons(renderControls(marks), true);
    expect(() => buildSplitReport(input({ marks }))).toThrow("The split values cannot be exported");
  });
  it("rejects finite large timestamps whose estimated frame indexes overflow", () => {
    const marks = { start: 1e308, finish: 1.1e308 };
    expect(() => buildSplitReport(input({ marks }))).toThrow("The estimated frame indexes cannot be exported");
    expectDownloadButtons(renderControls(marks), true);
  });
});
