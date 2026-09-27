export type BlueprintKpiDirection = "higher" | "lower";
export type BlueprintKpiStatus = "on_track" | "watch" | "off_track";

export type PlatformKpiTarget = {
  key: string;
  metric: string;
  targetValue: number;
  actualValue: number;
  unit: string;
  cadence: string;
  direction: BlueprintKpiDirection;
  dataSource: string;
};

export type PlatformArchitectureStep = {
  id: number;
  phase: string;
  title: string;
  shortTitle: string;
  lens: string;
  description: string;
  output: string;
  color: string;
  accent: string;
  capabilityIds: string[];
  enables: string;
  accountableOwner: string;
  ownerMandate: string;
  kpiTargets: PlatformKpiTarget[];
};

export type PlatformKpiPerformance = PlatformKpiTarget & {
  targetLabel: string;
  actualLabel: string;
  progressPercent: number;
  rawProgressPercent: number;
  status: BlueprintKpiStatus;
};

export type PlatformStagePerformance = Omit<PlatformArchitectureStep, "kpiTargets"> & {
  kpiTargets: PlatformKpiPerformance[];
  status: BlueprintKpiStatus;
  progressPercent: number;
};

export type InvestorHighlight = {
  id: "revenue" | "retention" | "growth";
  eyebrow: string;
  metric: string;
  actualLabel: string;
  targetLabel: string;
  status: BlueprintKpiStatus;
  progressPercent: number;
  supportingCopy: string;
};

export type PlatformKpiHistoryPoint = {
  stageId: number;
  kpiKey: string;
  actualValue: number;
  recordedAt: Date | string;
  dataSource: string;
};

export type InvestorKpiTrend = {
  id: InvestorHighlight["id"];
  metric: string;
  unit: string;
  direction: BlueprintKpiDirection;
  points: Array<{ value: number; recordedAt: Date | string }>;
  deltaValue: number;
  deltaLabel: string;
  trend: "up" | "down" | "flat";
  status: BlueprintKpiStatus;
};

export type InvestorEmailUpdate = {
  subject: string;
  previewText: string;
  emailText: string;
  generatedWith: "ai" | "fallback";
};

export const PLATFORM_ARCHITECTURE_STEPS: PlatformArchitectureStep[] = [
  {
    id: 1,
    phase: "Strategy",
    title: "Brand & Positioning",
    shortTitle: "Brand",
    lens: "Create a point of view athletes and coaches recognize.",
    description: "Define the athlete promise, visual system, category language, and ideal customer before product features compete for attention.",
    output: "Clear category, audience, and promise",
    color: "#aaff00",
    accent: "rgba(170,255,0,0.20)",
    capabilityIds: ["Athlete promise", "Positioning system", "Partner narrative"],
    enables: "Content direction, acquisition, and durable differentiation.",
    accountableOwner: "Chief Brand & Growth Officer",
    ownerMandate: "Own the category narrative, priority audience, and partner story.",
    kpiTargets: [
      { key: "brand-recall", metric: "Aided brand recall", targetValue: 30, actualValue: 18, unit: "%", cadence: "12-month target", direction: "higher", dataSource: "Planning baseline" },
      { key: "distribution-partners", metric: "Qualified distribution partners", targetValue: 12, actualValue: 8, unit: "partners", cadence: "Quarterly", direction: "higher", dataSource: "Planning baseline" },
    ],
  },
  {
    id: 2,
    phase: "Demand",
    title: "Content & Education",
    shortTitle: "Content",
    lens: "Teach before asking the athlete to buy.",
    description: "Package coach knowledge, drill education, editorial sports coverage, and proof-driven training stories into a repeatable demand engine.",
    output: "Trust, reach, and activated learners",
    color: "#67e8f9",
    accent: "rgba(103,232,249,0.18)",
    capabilityIds: ["Coach courses", "Sports Desk", "Drill library"],
    enables: "Product adoption and lower-cost audience growth.",
    accountableOwner: "Head of Content & Coach Education",
    ownerMandate: "Create trusted coaching value that moves an audience into training.",
    kpiTargets: [
      { key: "coach-lessons", metric: "Coach-backed lessons", targetValue: 8, actualValue: 6, unit: "lessons / month", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
      { key: "content-activation", metric: "Content-to-simulator activation", targetValue: 35, actualValue: 28, unit: "%", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
    ],
  },
  {
    id: 3,
    phase: "Product",
    title: "Core Drill Experience",
    shortTitle: "Simulator",
    lens: "Turn motion into a repeatable training rep.",
    description: "The simulator, field surfaces, equipment, 3D runner, timer, and session builder make the Cone Drill promise tangible in every workout.",
    output: "Configured drills and training reps",
    color: "#fbbf24",
    accent: "rgba(251,191,36,0.18)",
    capabilityIds: ["2D/3D simulator", "Equipment", "Performance timer"],
    enables: "Reliable performance data and shareable training moments.",
    accountableOwner: "VP, Product & Training Experience",
    ownerMandate: "Deliver a fast, repeatable rep experience athletes want to return to.",
    kpiTargets: [
      { key: "session-completion", metric: "First-session completion", targetValue: 70, actualValue: 72, unit: "%", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
      { key: "interactive-ready", metric: "Simulator interactive-ready time", targetValue: 3, actualValue: 2.6, unit: "seconds", cadence: "Weekly", direction: "lower", dataSource: "Planning baseline" },
    ],
  },
  {
    id: 4,
    phase: "Intelligence",
    title: "Athlete Intelligence",
    shortTitle: "Intelligence",
    lens: "Connect every rep to a better next decision.",
    description: "AI video analysis, sport assessments, progression tracking, and drill context turn activity into personalized learning and coaching signals.",
    output: "Insights, benchmarks, and next-best actions",
    color: "#a78bfa",
    accent: "rgba(167,139,250,0.18)",
    capabilityIds: ["AI analysis", "Assessments", "Progression plans"],
    enables: "Retention, coaching value, and individualized improvement.",
    accountableOwner: "Performance Intelligence Lead",
    ownerMandate: "Translate athlete signals into trusted, actionable training guidance.",
    kpiTargets: [
      { key: "assessment-completion", metric: "Assessment plan completion", targetValue: 50, actualValue: 42, unit: "%", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
      { key: "benchmark-improvement", metric: "8-week benchmark improvement", targetValue: 15, actualValue: 12, unit: "%", cadence: "Cohort", direction: "higher", dataSource: "Planning baseline" },
    ],
  },
  {
    id: 5,
    phase: "Network",
    title: "Coach & Team Network",
    shortTitle: "Network",
    lens: "Make development collaborative without losing athlete control.",
    description: "Teams, courses, shared clips, permission-aware coach feedback, camps, and dashboards create a connected performance environment.",
    output: "Shared standards and coaching loops",
    color: "#fb7185",
    accent: "rgba(251,113,133,0.18)",
    capabilityIds: ["Team dashboards", "Clip feedback", "Camps"],
    enables: "Coach adoption, social proof, and multi-user expansion.",
    accountableOwner: "Coach Success Lead",
    ownerMandate: "Make team onboarding, feedback, and recurring coaching value effortless.",
    kpiTargets: [
      { key: "team-activation", metric: "Team-member activation", targetValue: 70, actualValue: 67, unit: "%", cadence: "Cohort", direction: "higher", dataSource: "Planning baseline" },
      { key: "feedback-response", metric: "Coach feedback response", targetValue: 48, actualValue: 36, unit: "hours", cadence: "Weekly", direction: "lower", dataSource: "Planning baseline" },
    ],
  },
  {
    id: 6,
    phase: "Revenue",
    title: "Monetization & Growth",
    shortTitle: "Growth",
    lens: "Convert recurring performance value into durable revenue.",
    description: "Subscription plans, access codes, saved payment methods, coach offers, camps, and partner routes give each audience a way to commit.",
    output: "Recurring revenue and channel leverage",
    color: "#fb923c",
    accent: "rgba(251,146,60,0.18)",
    capabilityIds: ["Subscriptions", "Access codes", "Partner offers"],
    enables: "Reinvestment in product, content, and support.",
    accountableOwner: "Growth & Revenue Lead",
    ownerMandate: "Align offers, channels, and retention around measurable athlete value.",
    kpiTargets: [
      { key: "paid-conversion", metric: "Free-to-paid conversion", targetValue: 8, actualValue: 6.2, unit: "%", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
      { key: "revenue-retention", metric: "Monthly recurring revenue retention", targetValue: 90, actualValue: 92, unit: "%", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
    ],
  },
  {
    id: 7,
    phase: "Scale",
    title: "Operations & Scale",
    shortTitle: "Operations",
    lens: "Run a system athletes can trust at every level.",
    description: "Service operations, partner playbooks, permissions, quality control, content workflows, and reliability practices transform features into a company.",
    output: "Reliable delivery and profitable scale",
    color: "#f8fafc",
    accent: "rgba(248,250,252,0.14)",
    capabilityIds: ["Service playbooks", "Governance", "Quality systems"],
    enables: "Consistent outcomes as users, teams, and partners grow.",
    accountableOwner: "COO, Platform Operations",
    ownerMandate: "Protect reliability, operating quality, and cost discipline as the platform expands.",
    kpiTargets: [
      { key: "availability", metric: "Platform availability", targetValue: 99.9, actualValue: 99.93, unit: "%", cadence: "Monthly", direction: "higher", dataSource: "Planning baseline" },
      { key: "support-response", metric: "Support first response", targetValue: 1, actualValue: 0.7, unit: "business days", cadence: "Weekly", direction: "lower", dataSource: "Planning baseline" },
    ],
  },
];

export const PLATFORM_FOUNDATION = [
  { id: "identity", title: "Identity & Access", description: "Manus OAuth, athlete profiles, roles, membership and explicit permissions.", color: "#aaff00" },
  { id: "data", title: "Core Data & API", description: "tRPC contracts, MySQL/TiDB, Drizzle schema, typed product records.", color: "#67e8f9" },
  { id: "media", title: "Media & Compute", description: "Managed storage, 3D rendering, video processing, and server-side AI.", color: "#a78bfa" },
  { id: "commerce", title: "Commerce & Trust", description: "Stripe subscriptions, access codes, payment methods, audit-ready controls.", color: "#fb923c" },
  { id: "delivery", title: "Delivery & Reliability", description: "Web delivery, service health, observability, content and support operations.", color: "#f8fafc" },
] as const;

export const PLATFORM_FEEDBACK_LOOP = [
  { id: "signals", title: "Capture signals", description: "Usage, progress, video, content, subscription, and team signals." },
  { id: "learn", title: "Learn", description: "Find activation, retention, performance, and coaching patterns." },
  { id: "decide", title: "Decide", description: "Prioritize product, content, offers, and operations with evidence." },
  { id: "release", title: "Release & measure", description: "Ship experiments and new coaching value—then start the next loop." },
] as const;

export function getArchitectureStep(id: number) {
  return PLATFORM_ARCHITECTURE_STEPS.find((step) => step.id === id) ?? PLATFORM_ARCHITECTURE_STEPS[0];
}

export function getArchitectureKpi(stageId: number, key: string) {
  return getArchitectureStep(stageId).kpiTargets.find((kpi) => kpi.key === key);
}

export function getBuildCompletionLabel(completedSteps: number) {
  const clamped = Math.max(0, Math.min(completedSteps, PLATFORM_ARCHITECTURE_STEPS.length));
  return `${clamped} / ${PLATFORM_ARCHITECTURE_STEPS.length} platform stages mapped`;
}

export function getArchitectureKpiCount() {
  return PLATFORM_ARCHITECTURE_STEPS.reduce((total, step) => total + step.kpiTargets.length, 0);
}

export function formatKpiValue(value: number, unit: string) {
  const display = Number.isInteger(value) ? String(value) : value.toFixed(value < 10 ? 1 : 2).replace(/0+$/, "").replace(/\.$/, "");
  if (unit === "%") return `${display}%`;
  if (unit === "seconds") return `${display}s`;
  if (unit === "hours") return `${display} hrs`;
  if (unit === "business days") return `${display} business days`;
  return `${display} ${unit}`;
}

export function getKpiProgress(actualValue: number, targetValue: number, direction: BlueprintKpiDirection) {
  if (targetValue <= 0) return 0;
  const raw = direction === "higher" ? (actualValue / targetValue) * 100 : (targetValue / Math.max(actualValue, 0.0001)) * 100;
  return Math.max(0, raw);
}

export function getKpiStatus(actualValue: number, targetValue: number, direction: BlueprintKpiDirection): BlueprintKpiStatus {
  const progress = getKpiProgress(actualValue, targetValue, direction);
  if (progress >= 100) return "on_track";
  if (progress >= 80) return "watch";
  return "off_track";
}

export function createKpiPerformance(kpi: PlatformKpiTarget): PlatformKpiPerformance {
  const rawProgressPercent = getKpiProgress(kpi.actualValue, kpi.targetValue, kpi.direction);
  return {
    ...kpi,
    targetLabel: `${kpi.direction === "lower" ? "≤ " : "≥ "}${formatKpiValue(kpi.targetValue, kpi.unit)}`,
    actualLabel: formatKpiValue(kpi.actualValue, kpi.unit),
    progressPercent: Math.round(Math.min(100, rawProgressPercent)),
    rawProgressPercent: Math.round(rawProgressPercent),
    status: getKpiStatus(kpi.actualValue, kpi.targetValue, kpi.direction),
  };
}

export function createStagePerformance(stage: PlatformArchitectureStep): PlatformStagePerformance {
  const kpiTargets = stage.kpiTargets.map(createKpiPerformance);
  const averageProgress = kpiTargets.reduce((sum, kpi) => sum + kpi.rawProgressPercent, 0) / Math.max(kpiTargets.length, 1);
  const progressPercent = Math.round(Math.min(100, averageProgress));
  const status: BlueprintKpiStatus = averageProgress >= 100 ? "on_track" : averageProgress >= 80 ? "watch" : "off_track";
  return { ...stage, kpiTargets, progressPercent, status };
}

export function createDefaultPlatformPerformance() {
  return PLATFORM_ARCHITECTURE_STEPS.map(createStagePerformance);
}

export function getInvestorHighlights(stages: PlatformStagePerformance[]): InvestorHighlight[] {
  const findKpi = (stageId: number, key: string) => stages.find((stage) => stage.id === stageId)?.kpiTargets.find((kpi) => kpi.key === key);
  const conversion = findKpi(6, "paid-conversion");
  const retention = findKpi(6, "revenue-retention");
  const partners = findKpi(1, "distribution-partners");
  const makeHighlight = (id: InvestorHighlight["id"], eyebrow: string, kpi: PlatformKpiPerformance | undefined, supportingCopy: string): InvestorHighlight => ({
    id,
    eyebrow,
    metric: kpi?.metric ?? "Metric unavailable",
    actualLabel: kpi?.actualLabel ?? "—",
    targetLabel: kpi?.targetLabel ?? "—",
    status: kpi?.status ?? "watch",
    progressPercent: kpi?.progressPercent ?? 0,
    supportingCopy,
  });
  return [
    makeHighlight("revenue", "Revenue engine", conversion, "Conversion from the free training surface into recurring platform value."),
    makeHighlight("retention", "Retention", retention, "Revenue durability signal for the subscription and coaching ecosystem."),
    makeHighlight("growth", "Growth milestone", partners, "Distribution capacity across strategic sports, training, and team partners."),
  ];
}

const INVESTOR_KPI_REFS: Array<{ id: InvestorHighlight["id"]; stageId: number; kpiKey: string }> = [
  { id: "revenue", stageId: 6, kpiKey: "paid-conversion" },
  { id: "retention", stageId: 6, kpiKey: "revenue-retention" },
  { id: "growth", stageId: 1, kpiKey: "distribution-partners" },
];

export function getInvestorKpiRefs() {
  return INVESTOR_KPI_REFS;
}

export function getInvestorKpiTrends(
  stages: PlatformStagePerformance[],
  history: PlatformKpiHistoryPoint[],
): InvestorKpiTrend[] {
  return INVESTOR_KPI_REFS.map((reference) => {
    const kpi = stages
      .find((stage) => stage.id === reference.stageId)
      ?.kpiTargets.find((target) => target.key === reference.kpiKey);
    const rawPoints = history
      .filter((point) => point.stageId === reference.stageId && point.kpiKey === reference.kpiKey)
      .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());

    const monthPoints = new Map<string, PlatformKpiHistoryPoint>();
    rawPoints.forEach((point) => {
      const monthKey = new Date(point.recordedAt).toISOString().slice(0, 7);
      monthPoints.set(monthKey, point);
    });
    const points = Array.from(monthPoints.values()).slice(-6).map((point) => ({
      value: point.actualValue,
      recordedAt: point.recordedAt,
    }));
    const firstValue = points[0]?.value ?? kpi?.actualValue ?? 0;
    const lastValue = points.at(-1)?.value ?? kpi?.actualValue ?? 0;
    const deltaValue = lastValue - firstValue;
    const trend = Math.abs(deltaValue) < 0.001
      ? "flat"
      : (kpi?.direction === "lower" ? deltaValue < 0 : deltaValue > 0) ? "up" : "down";
    const deltaLabel = Math.abs(deltaValue) < 0.001
      ? "No change"
      : `${deltaValue > 0 ? "+" : "−"}${formatKpiValue(Math.abs(deltaValue), kpi?.unit ?? "")}`;

    return {
      id: reference.id,
      metric: kpi?.metric ?? "Metric unavailable",
      unit: kpi?.unit ?? "",
      direction: kpi?.direction ?? "higher",
      points: points.length > 0 ? points : [{ value: lastValue, recordedAt: new Date() }],
      deltaValue,
      deltaLabel,
      trend,
      status: kpi?.status ?? "watch",
    };
  });
}
