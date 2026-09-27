import { describe, expect, it } from "vitest";
import {
  createDefaultPlatformPerformance,
  getInvestorHighlights,
  getKpiStatus,
} from "@shared/platformBlueprint";
import { buildPlatformBlueprintPerformance } from "./platformBlueprintRouter";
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
