import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  createDefaultPlatformPerformance,
  createStagePerformance,
  getArchitectureKpi,
  getArchitectureStep,
  getInvestorHighlights,
  PLATFORM_ARCHITECTURE_STEPS,
  type PlatformArchitectureStep,
} from "@shared/platformBlueprint";
import {
  platformBlueprintKpiOverrides,
  platformBlueprintStageOverrides,
} from "../drizzle/schema";
import { getDb } from "./db";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";

const stageIdSchema = z.number().int().min(1).max(PLATFORM_ARCHITECTURE_STEPS.length);

function toNumber(value: string | number) {
  return typeof value === "number" ? value : Number(value);
}

export function buildPlatformBlueprintPerformance(
  stageRows: Array<{ stageId: number; accountableOwner: string; ownerMandate: string }>,
  kpiRows: Array<{ stageId: number; kpiKey: string; targetValue: string | number; actualValue: string | number; cadence: string; dataSource: string }>,
) {
  const stageOverrides = new Map(stageRows.map((row) => [row.stageId, row]));
  const kpiOverrides = new Map(kpiRows.map((row) => [`${row.stageId}:${row.kpiKey}`, row]));

  return PLATFORM_ARCHITECTURE_STEPS.map((stage) => {
    const stageOverride = stageOverrides.get(stage.id);
    const mergedStage: PlatformArchitectureStep = {
      ...stage,
      accountableOwner: stageOverride?.accountableOwner ?? stage.accountableOwner,
      ownerMandate: stageOverride?.ownerMandate ?? stage.ownerMandate,
      kpiTargets: stage.kpiTargets.map((kpi) => {
        const override = kpiOverrides.get(`${stage.id}:${kpi.key}`);
        if (!override) return kpi;
        return {
          ...kpi,
          targetValue: toNumber(override.targetValue),
          actualValue: toNumber(override.actualValue),
          cadence: override.cadence,
          dataSource: override.dataSource,
        };
      }),
    };
    return createStagePerformance(mergedStage);
  });
}

export const platformBlueprintRouter = router({
  /** Public operating scorecard. Defaults are returned if the database is unavailable. */
  dashboard: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) {
      const stages = createDefaultPlatformPerformance();
      return {
        stages,
        investorHighlights: getInvestorHighlights(stages),
        dataMode: "planning" as const,
        updatedAt: null,
      };
    }

    const [stageRows, kpiRows] = await Promise.all([
      db.select().from(platformBlueprintStageOverrides),
      db.select().from(platformBlueprintKpiOverrides),
    ]);
    const stages = buildPlatformBlueprintPerformance(stageRows, kpiRows);
    const latest = [...stageRows, ...kpiRows]
      .map((row) => row.updatedAt)
      .filter((value): value is Date => Boolean(value))
      .sort((a, b) => b.getTime() - a.getTime())[0] ?? null;

    return {
      stages,
      investorHighlights: getInvestorHighlights(stages),
      dataMode: stageRows.length > 0 || kpiRows.length > 0 ? "configured" as const : "planning" as const,
      updatedAt: latest,
    };
  }),

  /** Admin-only stage ownership update. */
  updateStage: adminProcedure
    .input(z.object({
      stageId: stageIdSchema,
      accountableOwner: z.string().trim().min(2).max(128),
      ownerMandate: z.string().trim().min(8).max(512),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const stage = getArchitectureStep(input.stageId);
      if (stage.id !== input.stageId) throw new Error("Blueprint stage not found");

      await db.insert(platformBlueprintStageOverrides).values({
        stageId: input.stageId,
        accountableOwner: input.accountableOwner,
        ownerMandate: input.ownerMandate,
        updatedByOpenId: ctx.user.openId,
      }).onDuplicateKeyUpdate({
        set: {
          accountableOwner: input.accountableOwner,
          ownerMandate: input.ownerMandate,
          updatedByOpenId: ctx.user.openId,
          updatedAt: new Date(),
        },
      });
      return { success: true };
    }),

  /** Admin-only target and actual KPI update. Numeric actuals make investor scorecards traceable. */
  updateKpi: adminProcedure
    .input(z.object({
      stageId: stageIdSchema,
      kpiKey: z.string().trim().min(2).max(64),
      targetValue: z.number().finite().min(0),
      actualValue: z.number().finite().min(0),
      cadence: z.string().trim().min(2).max(64),
      dataSource: z.string().trim().min(2).max(128),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const kpi = getArchitectureKpi(input.stageId, input.kpiKey);
      if (!kpi) throw new Error("Blueprint KPI not found");

      await db.insert(platformBlueprintKpiOverrides).values({
        stageId: input.stageId,
        kpiKey: input.kpiKey,
        targetValue: String(input.targetValue),
        actualValue: String(input.actualValue),
        cadence: input.cadence,
        dataSource: input.dataSource,
        updatedByOpenId: ctx.user.openId,
      }).onDuplicateKeyUpdate({
        set: {
          targetValue: String(input.targetValue),
          actualValue: String(input.actualValue),
          cadence: input.cadence,
          dataSource: input.dataSource,
          updatedByOpenId: ctx.user.openId,
          updatedAt: new Date(),
        },
      });
      return { success: true };
    }),

  /** Owner-admin can restore a stage to the shared planning defaults. */
  resetStage: adminProcedure
    .input(z.object({ stageId: stageIdSchema }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      await db.delete(platformBlueprintStageOverrides).where(eq(platformBlueprintStageOverrides.stageId, input.stageId));
      await db.delete(platformBlueprintKpiOverrides).where(eq(platformBlueprintKpiOverrides.stageId, input.stageId));
      return { success: true };
    }),
});
