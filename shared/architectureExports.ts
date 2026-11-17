import type { PlatformKpiPerformance, PlatformStagePerformance } from "./platformBlueprint";

export type ExportAudience = "investor" | "coach" | "operations";

export const ARCHITECTURE_AUDIENCES: Array<{
  id: ExportAudience;
  label: string;
  description: string;
  color: string;
}> = [
  { id: "investor", label: "Investor", description: "Conversion, revenue retention, and distribution capacity.", color: "#aaff00" },
  { id: "coach", label: "Coach", description: "Athlete improvement, team activation, and coaching feedback.", color: "#a78bfa" },
  { id: "operations", label: "Operations", description: "Reliability, support, simulator readiness, and retention.", color: "#67e8f9" },
];

export type ArchitectureReportContext = {
  audience: ExportAudience;
  view: string;
  selectedNodeId: string;
  selectedNodeTitle: string;
  title: string;
  stages: PlatformStagePerformance[];
  dataMode: "planning" | "configured";
  capturedAt: number;
  scorecardUpdatedAt: number | null;
};

export type ArchitectureAudienceKpi = PlatformKpiPerformance & {
  stageTitle: string;
  accountableOwner: string;
};

const AUDIENCE_KPI_REFS: Record<ExportAudience, Array<[number, string]>> = {
  investor: [[6, "paid-conversion"], [6, "revenue-retention"], [1, "distribution-partners"]],
  coach: [[4, "assessment-completion"], [4, "benchmark-improvement"], [5, "team-activation"], [5, "feedback-response"]],
  operations: [[7, "availability"], [7, "support-response"], [3, "interactive-ready"], [6, "revenue-retention"]],
};

/** Select only values present in this snapshot; never substitute planning defaults. */
export function getAudienceKpis(
  stages: PlatformStagePerformance[],
  audience: ExportAudience,
): ArchitectureAudienceKpi[] {
  return AUDIENCE_KPI_REFS[audience].flatMap(([stageId, key]) => {
    const stage = stages.find((candidate) => candidate.id === stageId);
    const kpi = stage?.kpiTargets.find((candidate) => candidate.key === key);
    return stage && kpi ? [{ ...kpi, stageTitle: stage.title, accountableOwner: stage.accountableOwner }] : [];
  });
}

/** Configured records are not necessarily verified or connected to live telemetry. */
export function getArchitectureReportingBasis(dataMode: ArchitectureReportContext["dataMode"]) {
  return dataMode === "planning"
    ? {
      label: "Planning baseline",
      actualLabel: "Planning actual",
      description: "Illustrative planning values and targets; not verified telemetry. Status and progress are calculated against the supplied planning targets.",
    }
    : {
      label: "Configured scorecard",
      actualLabel: "Configured actual",
      description: "Configured scorecard values and targets from the supplied snapshot; not independently verified telemetry. Source and cadence are reported per KPI.",
    };
}
