import { describe, expect, it } from "vitest";
import {
  getArchitectureStep,
  getBuildCompletionLabel,
  PLATFORM_ARCHITECTURE_STEPS,
  PLATFORM_FEEDBACK_LOOP,
  PLATFORM_FOUNDATION,
} from "./platformArchitecture";

describe("Cone Drill platform architecture", () => {
  it("maps the complete seven-stage build from brand through operations", () => {
    expect(PLATFORM_ARCHITECTURE_STEPS).toHaveLength(7);
    expect(PLATFORM_ARCHITECTURE_STEPS.map((step) => step.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(PLATFORM_ARCHITECTURE_STEPS[0]?.title).toBe("Brand & Positioning");
    expect(PLATFORM_ARCHITECTURE_STEPS[6]?.title).toBe("Operations & Scale");
  });

  it("keeps infrastructure and measurement as distinct supporting systems", () => {
    expect(PLATFORM_FOUNDATION).toHaveLength(5);
    expect(PLATFORM_FEEDBACK_LOOP).toHaveLength(4);
    expect(PLATFORM_FEEDBACK_LOOP[0]?.id).toBe("signals");
    expect(PLATFORM_FEEDBACK_LOOP[3]?.id).toBe("release");
  });

  it("returns a safe stage and bounded build label", () => {
    expect(getArchitectureStep(4)?.shortTitle).toBe("Intelligence");
    expect(getArchitectureStep(99)?.id).toBe(1);
    expect(getBuildCompletionLabel(20)).toBe("7 / 7 platform stages mapped");
  });
});
