import { describe, expect, it } from "vitest";
import { DRILLS } from "@/lib/drillData";
import {
  createDrillExportTimeline,
  getExportDimensions,
  getExportFormatLabel,
  getExportPhase,
  getPerformanceMetrics,
} from "./drillVideoExport";
import { CAMERA_PRESETS, DEFAULT_CAMERA_PRESET, getCameraPreset } from "./threeDCamera";

describe("branded drill video timeline", () => {
  it("places a selected drill between an intro and outro card", () => {
    const timeline = createDrillExportTimeline(6_000);
    expect(timeline.introMs).toBe(1_500);
    expect(timeline.drillMs).toBe(6_000);
    expect(timeline.outroMs).toBe(1_800);
    expect(timeline.totalMs).toBe(9_300);
    expect(getExportPhase(0, timeline)).toBe("intro");
    expect(getExportPhase(1_500, timeline)).toBe("drill");
    expect(getExportPhase(7_501, timeline)).toBe("outro");
  });

  it("uses drill performance metrics in branded cards", () => {
    const drill = DRILLS[0];
    const metrics = getPerformanceMetrics(drill);
    expect(metrics).toEqual([
      { label: "Target time", value: drill.metrics.estimatedTime },
      { label: "Distance", value: drill.metrics.totalDistance },
      { label: "Direction changes", value: `${drill.metrics.directionChanges}` },
      { label: "Cones", value: `${drill.metrics.coneCount}` },
    ]);
  });
});

describe("social-ready export formats", () => {
  it("keeps landscape film and adds a native vertical Reel format", () => {
    expect(getExportDimensions("landscape")).toEqual({ width: 1280, height: 720 });
    expect(getExportDimensions("portrait")).toEqual({ width: 720, height: 1280 });
    expect(getExportFormatLabel("portrait")).toBe("TikTok / Instagram Reels");
  });
});

describe("3D camera presets", () => {
  it("exposes sideline, overhead, and athlete-follow perspectives", () => {
    expect(CAMERA_PRESETS.map((preset) => preset.id)).toEqual(expect.arrayContaining(["sideline", "overhead", "follow"]));
    expect(getCameraPreset("overhead").label).toBe("Overhead");
    expect(getCameraPreset("follow").label).toBe("Athlete follow");
  });

  it("falls back to the default sideline perspective", () => {
    expect(getCameraPreset("unknown-camera").id).toBe(DEFAULT_CAMERA_PRESET);
  });
});
