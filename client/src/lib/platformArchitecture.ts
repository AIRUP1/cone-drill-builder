export type PlatformKpiTarget = {
  metric: string;
  target: string;
  cadence: string;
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
      { metric: "Aided brand recall", target: "30% of activated athletes", cadence: "12-month target" },
      { metric: "Qualified distribution partners", target: "12 signed partners / quarter", cadence: "Quarterly" },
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
      { metric: "Coach-backed lessons", target: "2 published / week", cadence: "Weekly" },
      { metric: "Content-to-simulator activation", target: "35% of engaged viewers", cadence: "Monthly" },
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
      { metric: "First-session completion", target: "≥ 70%", cadence: "Monthly" },
      { metric: "Simulator interactive-ready time", target: "≤ 3 seconds at p75", cadence: "Weekly" },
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
      { metric: "Assessment plan completion", target: "50% within 30 days", cadence: "Monthly" },
      { metric: "8-week benchmark improvement", target: "15% of assessed athletes", cadence: "Cohort" },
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
      { metric: "Team-member activation", target: "70% within 14 days", cadence: "Cohort" },
      { metric: "Coach feedback response", target: "< 48 hours", cadence: "Weekly" },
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
      { metric: "Free-to-paid conversion", target: "8%", cadence: "Monthly" },
      { metric: "Monthly recurring revenue retention", target: "≥ 90%", cadence: "Monthly" },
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
      { metric: "Platform availability", target: "99.9%", cadence: "Monthly" },
      { metric: "Support first response", target: "< 1 business day", cadence: "Weekly" },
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

export function getBuildCompletionLabel(completedSteps: number) {
  const clamped = Math.max(0, Math.min(completedSteps, PLATFORM_ARCHITECTURE_STEPS.length));
  return `${clamped} / ${PLATFORM_ARCHITECTURE_STEPS.length} platform stages mapped`;
}

export function getArchitectureKpiCount() {
  return PLATFORM_ARCHITECTURE_STEPS.reduce((total, step) => total + step.kpiTargets.length, 0);
}
