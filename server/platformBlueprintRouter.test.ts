import { describe, expect, it } from "vitest";
import {
  createDefaultPlatformPerformance,
  getInvestorHighlights,
  getInvestorKpiTrends,
  getKpiStatus,
} from "@shared/platformBlueprint";
import { buildInvestorEmailFallback, buildInvestorEmailPrompt, buildPlatformBlueprintPerformance } from "./platformBlueprintRouter";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("platform blueprint investor performance", () => {
  it("creates revenue, retention, and growth investor highlights from the shared scorecard", () => {
    const stages = createDefaultPlatformPerformance();
    const highlights = getInvestorHighlights(stages);

    expect(stages).toHaveLength(7);
    expect(highlights.map((highlight) => highlight.id)).toEqual(["revenue", "retention", "growth"]);
    expect(highlights[0]).toMatchObject({ metric: "Free-to-paid conversion", actualLabel: "6.2%", targetLabel: "≥ 8%" });
    expect(highlights[1]).toMatchObject({ metric: "Monthly recurring revenue retention", actualLabel: "92%", status: "on_track" });
  });

  it("uses direction-aware actual-versus-target status logic", () => {
    expect(getKpiStatus(72, 70, "higher")).toBe("on_track");
    expect(getKpiStatus(60, 70, "higher")).toBe("watch");
    expect(getKpiStatus(45, 70, "higher")).toBe("off_track");
    expect(getKpiStatus(2.6, 3, "lower")).toBe("on_track");
    expect(getKpiStatus(3.4, 3, "lower")).toBe("watch");
    expect(getKpiStatus(4.2, 3, "lower")).toBe("off_track");
  });

  it("merges persisted ownership and KPI edits into the investor scorecard", () => {
    const stages = buildPlatformBlueprintPerformance(
      [{ stageId: 6, accountableOwner: "Chief Revenue Officer", ownerMandate: "Own revenue quality and efficient growth." }],
      [{ stageId: 6, kpiKey: "paid-conversion", targetValue: "10", actualValue: "11", cadence: "Monthly", dataSource: "Finance snapshot" }],
    );
    const growth = stages.find((stage) => stage.id === 6);
    const conversion = growth?.kpiTargets.find((kpi) => kpi.key === "paid-conversion");

    expect(growth?.accountableOwner).toBe("Chief Revenue Officer");
    expect(growth?.ownerMandate).toBe("Own revenue quality and efficient growth.");
    expect(conversion).toMatchObject({ actualLabel: "11%", targetLabel: "≥ 10%", status: "on_track", dataSource: "Finance snapshot" });
  });

  it("creates direction-aware monthly investor trends without fabricating history", () => {
    const stages = createDefaultPlatformPerformance();
    const trends = getInvestorKpiTrends(stages, [
      { stageId: 6, kpiKey: "paid-conversion", actualValue: 4.8, dataSource: "Finance snapshot", recordedAt: new Date("2026-01-15T00:00:00Z") },
      { stageId: 6, kpiKey: "paid-conversion", actualValue: 6.2, dataSource: "Finance snapshot", recordedAt: new Date("2026-02-15T00:00:00Z") },
      { stageId: 6, kpiKey: "revenue-retention", actualValue: 89, dataSource: "Finance snapshot", recordedAt: new Date("2026-01-15T00:00:00Z") },
      { stageId: 6, kpiKey: "revenue-retention", actualValue: 92, dataSource: "Finance snapshot", recordedAt: new Date("2026-02-15T00:00:00Z") },
    ]);
    const revenue = trends.find((trend) => trend.id === "revenue");
    const retention = trends.find((trend) => trend.id === "retention");
    const growth = trends.find((trend) => trend.id === "growth");

    expect(revenue).toMatchObject({ trend: "up", deltaLabel: "+1.4%" });
    expect(retention).toMatchObject({ trend: "up", deltaLabel: "+3%" });
    expect(growth?.points).toHaveLength(1);
    expect(growth?.trend).toBe("flat");
  });

  it("builds an evidence-bound investor email fallback and AI prompt", () => {
    const stages = createDefaultPlatformPerformance();
    const dashboard = {
      stages,
      investorHighlights: getInvestorHighlights(stages),
      investorTrends: getInvestorKpiTrends(stages, []),
      dataMode: "planning" as const,
      updatedAt: null,
    };
    const fallback = buildInvestorEmailFallback(dashboard);
    const prompt = buildInvestorEmailPrompt(dashboard, "concise");

    expect(fallback.generatedWith).toBe("fallback");
    expect(fallback.emailText).toContain("planning baseline inputs");
    expect(prompt).toContain("never invent revenue dollars, user counts, fundraising claims, partnerships, or time periods");
  });
});

describe("platform blueprint administration", () => {
  it("blocks non-admin users from changing owners or KPI values", async () => {
    const ctx: TrpcContext = {
      user: {
        id: 1,
        openId: "athlete-user",
        name: "Athlete User",
        email: "athlete@example.com",
        loginMethod: "manus",
        googleId: null,
        avatarUrl: null,
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      },
      req: {} as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);

    await expect(caller.platformBlueprint.updateStage({
      stageId: 1,
      accountableOwner: "Unauthorized Owner",
      ownerMandate: "This action must not be allowed for an athlete user.",
    })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});
