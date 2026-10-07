export type OperationsView = "flow" | "operate" | "foundation" | "feedback";
export type OperationsLayer = "experience" | "operations" | "control" | "foundation";

export type OperationsNode = {
  id: string;
  layer: OperationsLayer;
  lane: string;
  title: string;
  shortTitle: string;
  description: string;
  operator: string;
  color: string;
  accent: string;
  outputs: string[];
  signals: string[];
  routes?: Array<{ label: string; path: string }>;
};

export type OperationsConnection = {
  from: string;
  to: string;
  label: string;
  type: "handoff" | "signal" | "control";
};

export const OPERATIONS_VIEWS: Array<{ id: OperationsView; label: string; detail: string; color: string }> = [
  { id: "flow", label: "Value flow", detail: "Follow the athlete and coach journey from discovery to measurable progress.", color: "#aaff00" },
  { id: "operate", label: "Operating pods", detail: "Inspect the teams and systems that deliver the experience every day.", color: "#22d3ee" },
  { id: "foundation", label: "Foundation", detail: "Reveal the durable systems that keep every experience trusted and available.", color: "#a78bfa" },
  { id: "feedback", label: "Feedback loop", detail: "See how product, coaching, revenue, and reliability signals guide the next decision.", color: "#fb923c" },
];

export const OPERATIONS_NODES: OperationsNode[] = [
  {
    id: "demand-engine",
    layer: "experience",
    lane: "Experience intake",
    title: "Demand & Discovery Engine",
    shortTitle: "Demand",
    description: "Sports-specific discovery, educational content, campaigns, and referral surfaces turn qualified attention into a first platform session.",
    operator: "Growth + Community",
    color: "#aaff00",
    accent: "rgba(170,255,0,0.16)",
    outputs: ["Qualified visits", "Coach/academy leads", "Content engagement"],
    signals: ["Source mix", "Activation rate", "Cost per qualified lead"],
    routes: [{ label: "Sports Desk", path: "/sports-desk" }, { label: "Pricing", path: "/pricing" }],
  },
  {
    id: "activation-concierge",
    layer: "experience",
    lane: "Experience intake",
    title: "Activation Concierge",
    shortTitle: "Activation",
    description: "Guided choices move a new athlete from sport and goals into a drill, a session, and a clear next action.",
    operator: "Product + Athlete Success",
    color: "#38bdf8",
    accent: "rgba(56,189,248,0.16)",
    outputs: ["Completed setup", "First training session", "Profile context"],
    signals: ["Time to first session", "Setup completion", "First-week retention"],
    routes: [{ label: "Simulator", path: "/simulator" }, { label: "Athlete profile", path: "/profile" }],
  },
  {
    id: "athlete-success",
    layer: "operations",
    lane: "Core operation",
    title: "Athlete Success Pod",
    shortTitle: "Athlete Success",
    description: "Delivers session continuity, assessment guidance, reminders, and a trustworthy progression path for every athlete.",
    operator: "Athlete Success + Performance Product",
    color: "#aaff00",
    accent: "rgba(170,255,0,0.15)",
    outputs: ["Saved sessions", "Assessment follow-ups", "Next-rep recommendations"],
    signals: ["Weekly active athletes", "Assessment adherence", "Personal-record growth"],
    routes: [{ label: "Assessment", path: "/assessment" }, { label: "Performance timer", path: "/performance" }],
  },
  {
    id: "coach-team",
    layer: "operations",
    lane: "Core operation",
    title: "Coach & Team Pod",
    shortTitle: "Coach & Team",
    description: "Gives coaches a clear roster view, drill context, athlete trends, and a place to turn observation into feedback.",
    operator: "Coach Experience",
    color: "#22d3ee",
    accent: "rgba(34,211,238,0.16)",
    outputs: ["Team trend views", "Coach feedback", "Accountable next actions"],
    signals: ["Weekly active coaches", "Roster coverage", "Feedback response rate"],
    routes: [{ label: "Team performance", path: "/team-performance" }, { label: "Clip gallery", path: "/clip-gallery" }],
  },
  {
    id: "content-education",
    layer: "operations",
    lane: "Core operation",
    title: "Content & Education Pod",
    shortTitle: "Content",
    description: "Connects drills, coaching cues, courses, sports news, and evidence-based education into usable training context.",
    operator: "Content + Performance Education",
    color: "#fbbf24",
    accent: "rgba(251,191,36,0.16)",
    outputs: ["Coach-ready education", "Drill applications", "Editorial cadence"],
    signals: ["Course starts", "Content saves", "Drill-to-course conversion"],
    routes: [{ label: "Courses", path: "/courses" }, { label: "Drill guide", path: "/drill-guide" }],
  },
  {
    id: "revenue-access",
    layer: "operations",
    lane: "Core operation",
    title: "Revenue & Access Pod",
    shortTitle: "Revenue & Access",
    description: "Handles pricing, subscriptions, promo access, entitlements, and an understandable path from trial to renewal.",
    operator: "Growth + Finance Operations",
    color: "#fb7185",
    accent: "rgba(251,113,133,0.16)",
    outputs: ["Activated subscriptions", "Entitlements", "Conversion insight"],
    signals: ["Trial conversion", "MRR", "Renewal and churn"],
    routes: [{ label: "Pricing", path: "/pricing" }, { label: "Subscription", path: "/subscription" }],
  },
  {
    id: "performance-intelligence",
    layer: "control",
    lane: "Operating intelligence",
    title: "Performance Intelligence",
    shortTitle: "Performance Intel",
    description: "Turns drill sessions, assessments, coach context, and personal trends into recommendations that guide the next rep.",
    operator: "Data + Performance Product",
    color: "#a78bfa",
    accent: "rgba(167,139,250,0.16)",
    outputs: ["Benchmark bands", "Progression signals", "Recommendation logic"],
    signals: ["Readiness trends", "Drill adherence", "Assessment deltas"],
    routes: [{ label: "Assessment", path: "/assessment" }, { label: "Platform blueprint", path: "/platform-blueprint" }],
  },
  {
    id: "operations-command",
    layer: "control",
    lane: "Operating intelligence",
    title: "Operations Command",
    shortTitle: "Operations",
    description: "Combines activity, support, adoption, security, and delivery signals into the operating priorities for the next release cycle.",
    operator: "Product Operations + Engineering",
    color: "#fb923c",
    accent: "rgba(251,146,60,0.16)",
    outputs: ["Priority queue", "Incident response", "Release decisions"],
    signals: ["Error rate", "Feature adoption", "Support volume"],
    routes: [{ label: "Activity log", path: "/activity" }, { label: "Execution roadmap", path: "/roadmap" }],
  },
  {
    id: "identity-access",
    layer: "foundation",
    lane: "Shared foundation",
    title: "Identity & Access",
    shortTitle: "Identity",
    description: "Manus OAuth, roles, sessions, entitlement boundaries, and clear access control protect the right experience for each person.",
    operator: "Security + Platform Engineering",
    color: "#aaff00",
    accent: "rgba(170,255,0,0.14)",
    outputs: ["Authenticated sessions", "Role boundaries", "Access continuity"],
    signals: ["Login success", "Authorization rejects", "Account lifecycle events"],
  },
  {
    id: "data-analytics",
    layer: "foundation",
    lane: "Shared foundation",
    title: "Data & Analytics",
    shortTitle: "Data",
    description: "Operational data, product events, and performance history create an accountable source for measurement and decisions.",
    operator: "Data Engineering",
    color: "#38bdf8",
    accent: "rgba(56,189,248,0.14)",
    outputs: ["Product event stream", "Performance records", "Decision dashboards"],
    signals: ["Data freshness", "Event coverage", "Query reliability"],
  },
  {
    id: "commerce-trust",
    layer: "foundation",
    lane: "Shared foundation",
    title: "Commerce & Trust",
    shortTitle: "Commerce",
    description: "Payment records, subscription status, promo controls, and a clear customer record support trusted commercial operations.",
    operator: "Payments + Finance Operations",
    color: "#fb7185",
    accent: "rgba(251,113,133,0.14)",
    outputs: ["Subscription state", "Payment methods", "Promo audit trail"],
    signals: ["Payment success", "Entitlement sync", "Refund and support risk"],
  },
  {
    id: "media-knowledge",
    layer: "foundation",
    lane: "Shared foundation",
    title: "Media & Knowledge",
    shortTitle: "Media",
    description: "Secure storage, linked coaching resources, drill context, and player media keep educational assets organized and accessible.",
    operator: "Content Operations + Platform",
    color: "#fbbf24",
    accent: "rgba(251,191,36,0.14)",
    outputs: ["Private media", "Course context", "Shared resources"],
    signals: ["Storage health", "Asset access", "Content quality flags"],
  },
  {
    id: "security-reliability",
    layer: "foundation",
    lane: "Shared foundation",
    title: "Security & Reliability",
    shortTitle: "Reliability",
    description: "Security headers, protected uploads, API controls, monitoring, tests, and graceful failure paths keep the platform dependable.",
    operator: "Platform Engineering",
    color: "#f97316",
    accent: "rgba(249,115,22,0.14)",
    outputs: ["Stable releases", "Protected data paths", "Incident visibility"],
    signals: ["Availability", "Error budget", "Security events"],
  },
];

export const OPERATIONS_CONNECTIONS: OperationsConnection[] = [
  { from: "demand-engine", to: "activation-concierge", label: "qualified intent", type: "handoff" },
  { from: "activation-concierge", to: "athlete-success", label: "first session", type: "handoff" },
  { from: "athlete-success", to: "coach-team", label: "team context", type: "handoff" },
  { from: "content-education", to: "athlete-success", label: "training context", type: "handoff" },
  { from: "revenue-access", to: "athlete-success", label: "entitlement", type: "control" },
  { from: "athlete-success", to: "performance-intelligence", label: "session + assessment signals", type: "signal" },
  { from: "coach-team", to: "performance-intelligence", label: "coach context", type: "signal" },
  { from: "performance-intelligence", to: "operations-command", label: "evidence", type: "signal" },
  { from: "operations-command", to: "demand-engine", label: "priority feedback", type: "control" },
  { from: "operations-command", to: "security-reliability", label: "release posture", type: "control" },
];

export const OPERATIONS_FOUNDATION_IDS = ["identity-access", "data-analytics", "commerce-trust", "media-knowledge", "security-reliability"];

export function getOperationsNode(id: string) {
  return OPERATIONS_NODES.find((node) => node.id === id) ?? OPERATIONS_NODES[0];
}

export function nodesForView(view: OperationsView) {
  if (view === "foundation") return OPERATIONS_NODES.filter((node) => node.layer === "foundation");
  if (view === "feedback") return OPERATIONS_NODES.filter((node) => node.layer === "control" || node.id === "athlete-success" || node.id === "coach-team" || node.id === "revenue-access");
  if (view === "operate") return OPERATIONS_NODES.filter((node) => node.layer === "operations" || node.layer === "control");
  return OPERATIONS_NODES.filter((node) => node.layer !== "foundation");
}

export function connectedNodeIds(nodeId: string) {
  return new Set(OPERATIONS_CONNECTIONS.flatMap((connection) => connection.from === nodeId || connection.to === nodeId ? [connection.from, connection.to] : []));
}
