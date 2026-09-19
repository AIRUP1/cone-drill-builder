import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { performanceTests, progressionAssessments, type PerformanceTest } from "../drizzle/schema";
import {
  ASSESSMENT_METRICS,
  SPORT_ASSESSMENT_PROFILES,
  createAssessmentSummary,
  type AssessmentMetricId,
  type AssessmentSport,
} from "../shared/sportAssessment";
import { getDb } from "./db";
import { protectedProcedure, router } from "./_core/trpc";

const assessmentSports = Object.keys(SPORT_ASSESSMENT_PROFILES) as [AssessmentSport, ...AssessmentSport[]];
const metricIds = ASSESSMENT_METRICS.map((metric) => metric.id) as [AssessmentMetricId, ...AssessmentMetricId[]];

const metricValuesSchema = z.object({
  forty_yard_dash: z.number().min(3).max(9),
  shuttle_5_10_5: z.number().min(3).max(9),
  short_shuttle: z.number().min(5).max(12),
  vertical_jump: z.number().min(8).max(60),
  broad_jump: z.number().min(48).max(180),
});

function toLatestSnapshot(rows: PerformanceTest[]) {
  const latest: Partial<Record<AssessmentMetricId, number>> = {};

  for (const row of rows) {
    const metricId = row.testType as AssessmentMetricId;
    if (!metricIds.includes(metricId) || latest[metricId] !== undefined) continue;
    latest[metricId] = metricId === "vertical_jump" || metricId === "broad_jump"
      ? row.primaryValue
      : Number((row.primaryValue / 1000).toFixed(2));
  }

  return latest;
}

function parseMetricValues(value: string): Partial<Record<AssessmentMetricId, number>> {
  try {
    return metricValuesSchema.partial().parse(JSON.parse(value));
  } catch {
    return {};
  }
}

export const progressionAssessmentRouter = router({
  /** Latest measurement for each assessment metric, pulled from the Performance Timer. */
  getTimerSnapshot: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return {};

    const rows = await db
      .select()
      .from(performanceTests)
      .where(eq(performanceTests.userOpenId, ctx.user.openId))
      .orderBy(desc(performanceTests.createdAt));

    return toLatestSnapshot(rows);
  }),

  /** Previous assessment snapshots for the athlete's selected sport. */
  getHistory: protectedProcedure
    .input(z.object({ sport: z.enum(assessmentSports), limit: z.number().int().min(1).max(24).default(8) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) return [];

      const rows = await db
        .select()
        .from(progressionAssessments)
        .where(and(
          eq(progressionAssessments.userOpenId, ctx.user.openId),
          eq(progressionAssessments.sport, input.sport),
        ))
        .orderBy(desc(progressionAssessments.createdAt))
        .limit(input.limit);

      return rows.map((row) => ({
        ...row,
        metricValues: parseMetricValues(row.metricValuesJson),
        focusAreas: (() => {
          try {
            return z.array(z.string()).parse(JSON.parse(row.focusAreasJson));
          } catch {
            return [];
          }
        })(),
      }));
    }),

  /** Persist a scored sport assessment and its training focus areas for the signed-in athlete. */
  saveAssessment: protectedProcedure
    .input(z.object({
      sport: z.enum(assessmentSports),
      position: z.string().min(1).max(64),
      metricValues: metricValuesSchema,
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const summary = createAssessmentSummary(input.sport, input.metricValues);
      const [result] = await db.insert(progressionAssessments).values({
        userOpenId: ctx.user.openId,
        sport: input.sport,
        position: input.position,
        score: summary.score,
        stage: summary.stage,
        metricValuesJson: JSON.stringify(input.metricValues),
        focusAreasJson: JSON.stringify(summary.focusAreas),
      }).$returningId();

      return {
        id: result.id,
        sport: input.sport,
        position: input.position,
        ...summary,
      };
    }),
});
