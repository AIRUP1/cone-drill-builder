import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
  createDefaultPlatformPerformance,
  createStagePerformance,
  getArchitectureKpi,
  getArchitectureStep,
  getInvestorHighlights,
  getInvestorKpiTrends,
  PLATFORM_ARCHITECTURE_STEPS,
  type InvestorEmailUpdate,
  type InvestorKpiTrend,
  type PlatformStagePerformance,
  type PlatformArchitectureStep,
} from "@shared/platformBlueprint";
import {
  platformBlueprintKpiHistory,
  platformBlueprintKpiOverrides,
  platformBlueprintStageOverrides,
} from "../drizzle/schema";
import { getDb } from "./db";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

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

type BlueprintDashboardData = {
  stages: PlatformStagePerformance[];
  investorHighlights: ReturnType<typeof getInvestorHighlights>;
  investorTrends: InvestorKpiTrend[];
  dataMode: "planning" | "configured";
  updatedAt: Date | null;
};

export async function loadBlueprintDashboard(): Promise<BlueprintDashboardData> {
  const db = await getDb();
  if (!db) {
    const stages = createDefaultPlatformPerformance();
    return {
      stages,
      investorHighlights: getInvestorHighlights(stages),
      investorTrends: getInvestorKpiTrends(stages, []),
      dataMode: "planning",
      updatedAt: null,
    };
  }

  const [stageRows, kpiRows, historyRows] = await Promise.all([
    db.select().from(platformBlueprintStageOverrides),
    db.select().from(platformBlueprintKpiOverrides),
    db.select().from(platformBlueprintKpiHistory).orderBy(desc(platformBlueprintKpiHistory.recordedAt)).limit(500),
  ]);
  const stages = buildPlatformBlueprintPerformance(stageRows, kpiRows);
  const investorTrends = getInvestorKpiTrends(stages, historyRows.map((row) => ({
    stageId: row.stageId,
    kpiKey: row.kpiKey,
    actualValue: toNumber(row.actualValue),
    dataSource: row.dataSource,
    recordedAt: row.recordedAt,
  })));
  const latest = [...stageRows, ...kpiRows, ...historyRows]
    .map((row) => "updatedAt" in row ? row.updatedAt : row.recordedAt)
    .filter((value): value is Date => Boolean(value))
    .sort((a, b) => b.getTime() - a.getTime())[0] ?? null;

  return {
    stages,
    investorHighlights: getInvestorHighlights(stages),
    investorTrends,
    dataMode: stageRows.length > 0 || kpiRows.length > 0 || historyRows.length > 0 ? "configured" : "planning",
    updatedAt: latest,
  };
}

export function buildInvestorEmailFallback(dashboard: BlueprintDashboardData): InvestorEmailUpdate {
  const [revenue, retention, growth] = dashboard.investorHighlights;
  const trendLine = dashboard.investorTrends
    .map((trend) => `${trend.metric}: ${trend.deltaLabel} across recorded months`)
    .join("; ");
  const reportingBasis = dashboard.dataMode === "configured"
    ? "administrator-configured KPI inputs"
    : "planning baseline inputs";

  return {
    subject: "Cone Drill Builder | KPI Operating Update",
    previewText: `${revenue?.metric ?? "Revenue"} ${revenue?.actualLabel ?? "—"}; ${retention?.metric ?? "Retention"} ${retention?.actualLabel ?? "—"}; ${growth?.metric ?? "Growth"} ${growth?.actualLabel ?? "—"}.`,
    emailText: `Hello,\n\nHere is the current Cone Drill Builder operating update, based on ${reportingBasis}.\n\nRevenue and retention\n• ${revenue?.metric ?? "Revenue"}: ${revenue?.actualLabel ?? "—"} against ${revenue?.targetLabel ?? "—"}.\n• ${retention?.metric ?? "Retention"}: ${retention?.actualLabel ?? "—"} against ${retention?.targetLabel ?? "—"}.\n\nGrowth\n• ${growth?.metric ?? "Growth"}: ${growth?.actualLabel ?? "—"} against ${growth?.targetLabel ?? "—"}.\n\nTrend context\n• ${trendLine || "Monthly KPI history will populate as administrators record scorecard updates."}\n\nExecution focus\n• Continue moving the seven-stage platform roadmap from training product to intelligence, coach network, recurring growth, and reliable operations.\n\nBest,\nCone Drill Builder`,
    generatedWith: "fallback",
  };
}

export function buildInvestorEmailPrompt(dashboard: BlueprintDashboardData, tone: "concise" | "momentum" | "formal") {
  const basis = dashboard.dataMode === "configured" ? "administrator-configured KPI inputs" : "planning baseline inputs";
  return `Create an email-ready investor update for Cone Drill Builder. Tone: ${tone}. Use only the supplied KPI data; never invent revenue dollars, user counts, fundraising claims, partnerships, or time periods. Clearly state that the reporting basis is ${basis}. Keep the email concise, professional, and evidence-led. Return JSON with subject, previewText, and emailText only.\n\nCurrent scorecard:\n${JSON.stringify({
    highlights: dashboard.investorHighlights,
    trends: dashboard.investorTrends.map((trend) => ({ metric: trend.metric, deltaLabel: trend.deltaLabel, trend: trend.trend, status: trend.status })),
    stageProgress: dashboard.stages.map((stage) => ({ name: stage.title, progress: stage.progressPercent, status: stage.status })),
  })}`;
}

function parseInvestorEmail(raw: string, fallback: InvestorEmailUpdate): InvestorEmailUpdate {
  try {
    const parsed = JSON.parse(raw.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim()) as Partial<InvestorEmailUpdate>;
    if (typeof parsed.subject !== "string" || typeof parsed.previewText !== "string" || typeof parsed.emailText !== "string") return fallback;
    return { subject: parsed.subject, previewText: parsed.previewText, emailText: parsed.emailText, generatedWith: "ai" };
  } catch {
    return fallback;
  }
}

export const platformBlueprintRouter = router({
  /** Public operating scorecard. Defaults are returned if the database is unavailable. */
  dashboard: publicProcedure.query(loadBlueprintDashboard),

  /** Generate a concise email-ready investor update from the current scorecard. */
  generateInvestorUpdate: adminProcedure
    .input(z.object({ tone: z.enum(["concise", "momentum", "formal"]).default("concise") }))
    .mutation(async ({ input }) => {
      const dashboard = await loadBlueprintDashboard();
      const fallback = buildInvestorEmailFallback(dashboard);
      try {
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are a precise investor communications editor. Return valid JSON only." },
            { role: "user", content: buildInvestorEmailPrompt(dashboard, input.tone) },
          ],
          response_format: { type: "json_object" },
        });
        const content = response.choices[0]?.message.content;
        const raw = typeof content === "string" ? content : JSON.stringify(content);
        return parseInvestorEmail(raw, fallback);
      } catch (error) {
        console.error("[Investor update generator]", error);
        return fallback;
      }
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
      await db.insert(platformBlueprintKpiHistory).values({
        stageId: input.stageId,
        kpiKey: input.kpiKey,
        actualValue: String(input.actualValue),
        dataSource: input.dataSource,
        recordedByOpenId: ctx.user.openId,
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
