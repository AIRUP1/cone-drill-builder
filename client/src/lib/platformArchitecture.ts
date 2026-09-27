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
