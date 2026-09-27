import { describe, expect, it } from "vitest";
import {
  getBlueprintExportFilename,
  getBlueprintExportPixelRatio,
} from "./platformBlueprintExport";
import {
  getArchitectureKpiCount,
  PLATFORM_ARCHITECTURE_STEPS,
} from "./platformArchitecture";

describe("platform blueprint exports", () => {
  it("uses presentation-ready names for both download types", () => {
    expect(getBlueprintExportFilename("png")).toBe("cone-drill-platform-architecture-blueprint.png");
    expect(getBlueprintExportFilename("pdf")).toBe("cone-drill-platform-architecture-blueprint.pdf");
    expect(getBlueprintExportFilename("pdf", "cone-drill-investor-blueprint-one-page")).toBe("cone-drill-investor-blueprint-one-page.pdf");
  });

  it("keeps exports high quality without exceeding a safe render scale", () => {
    expect(getBlueprintExportPixelRatio(1280, 720)).toBe(3);
    expect(getBlueprintExportPixelRatio(1600, 2400)).toBeCloseTo(4400 / 2400, 4);
    expect(getBlueprintExportPixelRatio(8000, 4500)).toBe(1.5);
  });
});

describe("platform blueprint accountability", () => {
  it("assigns an accountable owner and two measurable targets to every stage", () => {
    expect(getArchitectureKpiCount()).toBe(14);
    for (const stage of PLATFORM_ARCHITECTURE_STEPS) {
      expect(stage.accountableOwner.length).toBeGreaterThan(0);
      expect(stage.ownerMandate.length).toBeGreaterThan(0);
      expect(stage.kpiTargets).toHaveLength(2);
      stage.kpiTargets.forEach((kpi) => {
        expect(kpi.metric.length).toBeGreaterThan(0);
        expect(kpi.targetValue).toBeGreaterThan(0);
        expect(kpi.actualValue).toBeGreaterThanOrEqual(0);
        expect(kpi.key.length).toBeGreaterThan(0);
        expect(kpi.cadence.length).toBeGreaterThan(0);
      });
    }
  });
});
