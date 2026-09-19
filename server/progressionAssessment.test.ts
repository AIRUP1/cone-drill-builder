import { describe, expect, it } from "vitest";
import {
  ASSESSMENT_METRICS,
  SPORT_ASSESSMENT_PROFILES,
  createAssessmentSummary,
  getAssessmentStage,
  scoreAssessmentMetric,
  type AssessmentMetricId,
} from "../shared/sportAssessment";

describe("sport assessment profile integrity", () => {
  it("provides a profile for every supported sport", () => {
    expect(Object.keys(SPORT_ASSESSMENT_PROFILES)).toHaveLength(9);
    expect(SPORT_ASSESSMENT_PROFILES.Football.positions).toContain("QB");
    expect(SPORT_ASSESSMENT_PROFILES.Football.positions).toContain("DB");
  });

  it("defines all five assessment targets per sport", () => {
    for (const profile of Object.values(SPORT_ASSESSMENT_PROFILES)) {
      expect(Object.keys(profile.targets)).toHaveLength(ASSESSMENT_METRICS.length);
      for (const metric of ASSESSMENT_METRICS) {
        expect(profile.targets[metric.id]).toMatchObject({
          average: expect.any(Number),
          strong: expect.any(Number),
          elite: expect.any(Number),
        });
      }
    }
  });

  it("orders time targets from elite to average and power targets from average to elite", () => {
    for (const profile of Object.values(SPORT_ASSESSMENT_PROFILES)) {
      for (const metric of ASSESSMENT_METRICS) {
        const target = profile.targets[metric.id];
        if (metric.lowerIsBetter) {
          expect(target.elite).toBeLessThan(target.strong);
          expect(target.strong).toBeLessThan(target.average);
        } else {
          expect(target.elite).toBeGreaterThan(target.strong);
          expect(target.strong).toBeGreaterThan(target.average);
        }
      }
    }
  });
});

describe("assessment score calculation", () => {
  const football = SPORT_ASSESSMENT_PROFILES.Football;

  it("rewards faster time scores", () => {
    const target = football.targets.forty_yard_dash;
    expect(scoreAssessmentMetric("forty_yard_dash", target.elite, target)).toBe(100);
    expect(scoreAssessmentMetric("forty_yard_dash", target.strong, target)).toBeGreaterThan(
      scoreAssessmentMetric("forty_yard_dash", target.average, target),
    );
  });

  it("rewards higher jump scores", () => {
    const target = football.targets.vertical_jump;
    expect(scoreAssessmentMetric("vertical_jump", target.elite, target)).toBe(100);
    expect(scoreAssessmentMetric("vertical_jump", target.strong, target)).toBeGreaterThan(
      scoreAssessmentMetric("vertical_jump", target.average, target),
    );
  });

  it("creates an elite-quality assessment summary", () => {
    const values = Object.fromEntries(
      ASSESSMENT_METRICS.map((metric) => [metric.id, football.targets[metric.id].elite]),
    ) as Record<AssessmentMetricId, number>;

    const summary = createAssessmentSummary("Football", values);
    expect(summary.score).toBe(100);
    expect(summary.stage).toBe("perform");
    expect(summary.metrics).toHaveLength(5);
  });

  it("uses the two lowest dimensions as progression focus areas", () => {
    const summary = createAssessmentSummary("Football", {
      forty_yard_dash: 4.45,
      shuttle_5_10_5: 5.25,
      short_shuttle: 8.5,
      vertical_jump: 39,
      broad_jump: 126,
    });

    expect(summary.focusAreas).toEqual(["Movement efficiency", "Change of direction"]);
  });
});

describe("assessment progression stages", () => {
  it("maps scores to the intended four stages", () => {
    expect(getAssessmentStage(42)).toBe("foundation");
    expect(getAssessmentStage(55)).toBe("build");
    expect(getAssessmentStage(70)).toBe("compete");
    expect(getAssessmentStage(85)).toBe("perform");
  });
});
