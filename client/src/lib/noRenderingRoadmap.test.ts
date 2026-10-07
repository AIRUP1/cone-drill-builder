import { describe, expect, it } from "vitest";
import {
  milestonesForWeek,
  parseRoadmapTracking,
  phaseForWeek,
  ROADMAP_MILESTONES,
  roadmapProgress,
  updateRoadmapTracking,
} from "./noRenderingRoadmap";

describe("no-rendering roadmap", () => {
  it("covers exactly twelve scheduled delivery weeks", () => {
    const scheduledWeeks = [...new Set(ROADMAP_MILESTONES.flatMap((milestone) => milestone.week === null ? [] : [milestone.week]))].sort((a, b) => a - b);
    expect(scheduledWeeks).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
  });

  it("keeps App Store work as explicit release gates outside the no-rendering weeks", () => {
    const releaseGates = ROADMAP_MILESTONES.filter((milestone) => milestone.releaseGate);
    expect(releaseGates).toHaveLength(5);
    expect(releaseGates.every((milestone) => milestone.week === null && milestone.phaseId === "market_readiness")).toBe(true);
  });

  it("tracks completion and preserves notes in a safe local record", () => {
    const first = ROADMAP_MILESTONES[0];
    const tracking = updateRoadmapTracking({}, first.id, { status: "in_progress", note: "Analytics taxonomy drafted" }, 100);
    const completed = updateRoadmapTracking(tracking, first.id, { status: "complete" }, 200);

    expect(completed[first.id]).toMatchObject({ status: "complete", note: "Analytics taxonomy drafted", updatedAt: 200 });
    expect(roadmapProgress([first], completed)).toMatchObject({ total: 1, complete: 1, inProgress: 0, blocked: 0, percent: 100 });
  });

  it("recovers safely from malformed stored tracking", () => {
    expect(parseRoadmapTracking("not-json")).toEqual({});
    expect(parseRoadmapTracking(JSON.stringify({ unsafe: { status: "not-a-status", note: 42 } }))).toEqual({});
  });

  it("maps weekly selection to the correct operating phase and milestones", () => {
    expect(phaseForWeek(1).id).toBe("baseline");
    expect(phaseForWeek(5).id).toBe("intelligence");
    expect(phaseForWeek(11).id).toBe("growth");
    expect(milestonesForWeek(12).map((milestone) => milestone.id)).toContain("commercial-activation");
  });
});
