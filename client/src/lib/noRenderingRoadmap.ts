export type RoadmapStatus = "not_started" | "in_progress" | "blocked" | "complete";
export type RoadmapPhaseId = "baseline" | "activation" | "intelligence" | "coach_ops" | "growth" | "market_readiness";

export type RoadmapPhase = {
  id: RoadmapPhaseId;
  label: string;
  weeks: string;
  weekStart: number;
  weekEnd: number;
  outcome: string;
  owner: string;
  accent: string;
  successMeasures: string[];
};

export type RoadmapMilestone = {
  id: string;
  phaseId: RoadmapPhaseId;
  week: number | null;
  title: string;
  description: string;
  owner: string;
  priority: "P0" | "P1" | "P2" | "P3" | "Release";
  acceptance: string;
  linkedPath?: string;
  releaseGate?: boolean;
};

export type RoadmapTrackingEntry = {
  status: RoadmapStatus;
  note: string;
  updatedAt: number;
};

export type RoadmapTracking = Record<string, RoadmapTrackingEntry>;

export const ROADMAP_TRACKING_STORAGE_KEY = "cone-drill-builder.no-rendering-roadmap.v1";

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "baseline",
    label: "Asset governance & baseline",
    weeks: "Week 1",
    weekStart: 1,
    weekEnd: 1,
    outcome: "Freeze the media workspace and establish a trustworthy data and release baseline.",
    owner: "Product + Engineering",
    accent: "#aaff00",
    successMeasures: ["Zero active media jobs", "Asset inventory reconciled", "Event taxonomy approved", "Baseline funnel captured"],
  },
  {
    id: "activation",
    label: "Activation & simulator usability",
    weeks: "Weeks 2–4",
    weekStart: 2,
    weekEnd: 4,
    outcome: "A new athlete can create a profile, select a sport, launch a drill, and record a session with minimal friction.",
    owner: "Product + Frontend",
    accent: "#38bdf8",
    successMeasures: ["≥70% launch a simulator session", "≥40% save a first drill or assessment", "Mobile core path success ≥95%"],
  },
  {
    id: "intelligence",
    label: "Athlete intelligence & progression",
    weeks: "Weeks 5–7",
    weekStart: 5,
    weekEnd: 7,
    outcome: "Assessments, benchmarks, personal records, and reminders produce a clear next-training recommendation.",
    owner: "Performance Product + Backend",
    accent: "#a78bfa",
    successMeasures: ["≥50% assessment follow-up", "Benchmark coverage across priority sports", "No broken reminder cadence"],
  },
  {
    id: "coach_ops",
    label: "Coach & team operations",
    weeks: "Weeks 8–10",
    weekStart: 8,
    weekEnd: 10,
    outcome: "Coaches can view team trends, review athlete activity, and leave structured text feedback.",
    owner: "Coach Experience + Backend",
    accent: "#22d3ee",
    successMeasures: ["Roster dashboard live", "Feedback adoption tracked", "Weekly active coach/team reporting"],
  },
  {
    id: "growth",
    label: "Growth, SEO & commercial readiness",
    weeks: "Weeks 11–12",
    weekStart: 11,
    weekEnd: 12,
    outcome: "A public funnel connects search discovery, platform value, pricing, and access-code conversion.",
    owner: "Growth + Product",
    accent: "#fb923c",
    successMeasures: ["Technical SEO pass", "Measurable sign-up funnel", "Pricing and promo conversion tracked"],
  },
  {
    id: "market_readiness",
    label: "App Store readiness lane",
    weeks: "Release gate",
    weekStart: 0,
    weekEnd: 0,
    outcome: "Move from a marketable web/PWA product to an iOS submission package with Apple review prerequisites complete.",
    owner: "Product + iOS + Legal",
    accent: "#f472b6",
    successMeasures: ["Native iOS build tested", "StoreKit purchase flow reviewed", "Privacy and deletion flows complete", "App Review package prepared"],
  },
];

export const ROADMAP_MILESTONES: RoadmapMilestone[] = [
  {
    id: "asset-governance",
    phaseId: "baseline",
    week: 1,
    title: "Freeze the media workspace",
    description: "Preserve the completed cloud asset library and prevent untracked rendering or asset sprawl.",
    owner: "Product + Engineering",
    priority: "P0",
    acceptance: "Inventory retained, zero active media jobs, and no generator work added to the sprint board.",
  },
  {
    id: "activation-events",
    phaseId: "baseline",
    week: 1,
    title: "Instrument the activation funnel",
    description: "Track a trusted sequence from landing visit through subscription start.",
    owner: "Product + Engineering",
    priority: "P0",
    acceptance: "Landing, simulator, drill, profile, assessment, pricing, code, and subscription events are defined and measurable.",
    linkedPath: "/activity",
  },
  {
    id: "seo-baseline",
    phaseId: "baseline",
    week: 1,
    title: "Record the technical release baseline",
    description: "Establish SEO, performance, mobile, and error-rate baselines before growth work begins.",
    owner: "Product + Growth",
    priority: "P0",
    acceptance: "Event taxonomy approved; funnel and core page-performance baseline documented.",
  },
  {
    id: "guided-first-session",
    phaseId: "activation",
    week: 2,
    title: "Build the guided first-session flow",
    description: "Lead a new athlete from sport selection to a recommended drill, setup confirmation, session save, and next action.",
    owner: "Product + Frontend",
    priority: "P0",
    acceptance: "A new athlete completes sport → recommended drill → setup → session save without an empty-state dead end.",
    linkedPath: "/simulator",
  },
  {
    id: "profile-entry-points",
    phaseId: "activation",
    week: 3,
    title: "Unify athlete profile entry points",
    description: "Make profile, access, billing, and assessment context discoverable from desktop and mobile navigation.",
    owner: "Product + Frontend",
    priority: "P0",
    acceptance: "Account entry exposes profile, access, billing, and assessment paths consistently across breakpoints.",
    linkedPath: "/profile",
  },
  {
    id: "mobile-core-path",
    phaseId: "activation",
    week: 4,
    title: "Validate the mobile core path",
    description: "Remove friction from profile completion, drill launch, and session saving on phone-sized screens.",
    owner: "Frontend QA",
    priority: "P0",
    acceptance: "Mobile core path passes at ≥95% in release validation with no blocking navigation defects.",
    linkedPath: "/simulator",
  },
  {
    id: "assessment-recommendations",
    phaseId: "intelligence",
    week: 5,
    title: "Translate assessments into next actions",
    description: "Each assessment should surface a benchmark band, personal trend, drill recommendation, and retest cadence.",
    owner: "Performance Product",
    priority: "P1",
    acceptance: "Every saved assessment yields a clear training recommendation and a visible retest date.",
    linkedPath: "/assessment",
  },
  {
    id: "benchmark-calibration",
    phaseId: "intelligence",
    week: 6,
    title: "Calibrate benchmark profiles",
    description: "Make comparison guidance relevant to sport, position where applicable, age range, and stated reference basis.",
    owner: "Performance Product + Data",
    priority: "P1",
    acceptance: "Priority sport benchmarks disclose their demographic profile and reference basis.",
    linkedPath: "/assessment",
  },
  {
    id: "retest-preferences",
    phaseId: "intelligence",
    week: 7,
    title: "Complete reminder preferences",
    description: "Support a visible cadence, opt-out controls, and a next scheduled assessment without notification fatigue.",
    owner: "Backend + Product",
    priority: "P1",
    acceptance: "Users can choose a cadence, opt out, and see their next scheduled assessment.",
    linkedPath: "/assessment",
  },
  {
    id: "team-dashboard-refinement",
    phaseId: "coach_ops",
    week: 8,
    title: "Refine the coach team dashboard",
    description: "Bring team trends, activity, assessment status, and drill adoption into a single cohort view.",
    owner: "Coach Experience",
    priority: "P2",
    acceptance: "A coach can identify roster trends and athletes needing attention from one view.",
    linkedPath: "/team-performance",
  },
  {
    id: "structured-feedback",
    phaseId: "coach_ops",
    week: 9,
    title: "Add structured coach feedback",
    description: "Create a durable coaching record with text feedback, categories, and next actions—without new video rendering.",
    owner: "Coach Experience + Backend",
    priority: "P2",
    acceptance: "Coaches can attach categorized feedback and next actions to an athlete or assessment.",
    linkedPath: "/clip-gallery",
  },
  {
    id: "team-permissions-report",
    phaseId: "coach_ops",
    week: 10,
    title: "Audit team permissions and reports",
    description: "Define access boundaries and deliver a data-based coach report for training and recruiting meetings.",
    owner: "Backend + Security",
    priority: "P2",
    acceptance: "Roles are tested and a downloadable report covers trends, adherence, and feedback.",
    linkedPath: "/team-performance",
  },
  {
    id: "sport-landing-content",
    phaseId: "growth",
    week: 11,
    title: "Publish sport-specific discovery pages",
    description: "Connect search intent to platform value for football/QB, defensive back, agility, and multisport performance.",
    owner: "Growth + Product",
    priority: "P3",
    acceptance: "Each priority sport has an SEO-ready entry page with source-reviewed content and a crawlability check.",
  },
  {
    id: "commercial-activation",
    phaseId: "growth",
    week: 12,
    title: "Streamline pricing-to-access conversion",
    description: "Make pricing, access codes, profile state, and subscription confirmation form one clear activation path.",
    owner: "Growth + Product",
    priority: "P3",
    acceptance: "Price and promo-code conversion are measurable and lead to a confirmed activated profile state.",
    linkedPath: "/pricing",
  },
  {
    id: "sports-desk-outreach",
    phaseId: "growth",
    week: 12,
    title: "Set the editorial and academy outreach cadence",
    description: "Operate a sourced weekly sports brief and a measurable coach/academy pilot kit without producing new video.",
    owner: "Growth",
    priority: "P3",
    acceptance: "Sports Desk cadence, pilot checklist, onboarding email sequence, and pilot success measures are ready.",
    linkedPath: "/sports-desk",
  },
  {
    id: "ios-native-package",
    phaseId: "market_readiness",
    week: null,
    title: "Create and test a native iOS package",
    description: "Package the React product in a maintained iOS wrapper, configure app identifiers, and test on physical iPhone and iPad devices.",
    owner: "iOS Engineering",
    priority: "Release",
    acceptance: "Signed archive installs through TestFlight with device QA for auth, uploads, camera, simulator, and recovery paths.",
    releaseGate: true,
  },
  {
    id: "storekit-subscriptions",
    phaseId: "market_readiness",
    week: null,
    title: "Implement the Apple purchase strategy",
    description: "Review the Stripe subscription experience and implement StoreKit or an approved purchase-link approach for iOS storefronts.",
    owner: "Payments + iOS",
    priority: "Release",
    acceptance: "Subscription purchase, restore, cancellation, and entitlement behavior are verified in Apple sandbox testing.",
    releaseGate: true,
  },
  {
    id: "privacy-legal-support",
    phaseId: "market_readiness",
    week: null,
    title: "Publish privacy, terms, and support surfaces",
    description: "Create public policy and support pages, prepare App Store privacy disclosures, and document collection and retention behavior.",
    owner: "Legal + Product",
    priority: "Release",
    acceptance: "Public policy/support URLs and App Store Connect privacy questionnaire are complete and reviewed.",
    releaseGate: true,
  },
  {
    id: "account-deletion",
    phaseId: "market_readiness",
    week: null,
    title: "Provide in-app account deletion",
    description: "Let account holders request complete deletion of their account and associated data with clear subscription handling.",
    owner: "Backend + Legal",
    priority: "Release",
    acceptance: "In-app deletion is easy to find, confirms scope and timing, and handles retained legal records transparently.",
    releaseGate: true,
  },
  {
    id: "app-store-connect-package",
    phaseId: "market_readiness",
    week: null,
    title: "Prepare App Store Connect submission",
    description: "Create listing metadata, age rating, screenshots, review notes, test credentials, and a TestFlight beta plan.",
    owner: "Product Marketing + iOS",
    priority: "Release",
    acceptance: "All review assets, test account instructions, screenshots, and release notes are ready for submission.",
    releaseGate: true,
  },
];

export const ROADMAP_STATUS_META: Record<RoadmapStatus, { label: string; color: string; background: string }> = {
  not_started: { label: "Not started", color: "#94a3b8", background: "rgba(148,163,184,0.12)" },
  in_progress: { label: "In progress", color: "#38bdf8", background: "rgba(56,189,248,0.12)" },
  blocked: { label: "Blocked", color: "#fb7185", background: "rgba(251,113,133,0.12)" },
  complete: { label: "Complete", color: "#aaff00", background: "rgba(170,255,0,0.12)" },
};

export function parseRoadmapTracking(value: string | null): RoadmapTracking {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return Object.entries(parsed).reduce<RoadmapTracking>((tracking, [id, raw]) => {
      if (!raw || typeof raw !== "object") return tracking;
      const entry = raw as Partial<RoadmapTrackingEntry>;
      if (!entry.status || !Object.hasOwn(ROADMAP_STATUS_META, entry.status)) return tracking;
      tracking[id] = {
        status: entry.status,
        note: typeof entry.note === "string" ? entry.note.slice(0, 800) : "",
        updatedAt: typeof entry.updatedAt === "number" ? entry.updatedAt : 0,
      };
      return tracking;
    }, {});
  } catch {
    return {};
  }
}

export function milestoneTracking(tracking: RoadmapTracking, milestoneId: string): RoadmapTrackingEntry {
  return tracking[milestoneId] ?? { status: "not_started", note: "", updatedAt: 0 };
}

export function updateRoadmapTracking(
  tracking: RoadmapTracking,
  milestoneId: string,
  changes: Partial<Pick<RoadmapTrackingEntry, "status" | "note">>,
  updatedAt: number,
): RoadmapTracking {
  const current = milestoneTracking(tracking, milestoneId);
  return {
    ...tracking,
    [milestoneId]: {
      status: changes.status ?? current.status,
      note: changes.note ?? current.note,
      updatedAt,
    },
  };
}

export function roadmapProgress(milestones: RoadmapMilestone[], tracking: RoadmapTracking) {
  const complete = milestones.filter((milestone) => milestoneTracking(tracking, milestone.id).status === "complete").length;
  const inProgress = milestones.filter((milestone) => milestoneTracking(tracking, milestone.id).status === "in_progress").length;
  const blocked = milestones.filter((milestone) => milestoneTracking(tracking, milestone.id).status === "blocked").length;
  return {
    total: milestones.length,
    complete,
    inProgress,
    blocked,
    percent: milestones.length ? Math.round((complete / milestones.length) * 100) : 0,
  };
}

export function phaseProgress(phaseId: RoadmapPhaseId, tracking: RoadmapTracking) {
  return roadmapProgress(ROADMAP_MILESTONES.filter((milestone) => milestone.phaseId === phaseId), tracking);
}

export function milestonesForWeek(week: number) {
  return ROADMAP_MILESTONES.filter((milestone) => milestone.week === week);
}

export function phaseForWeek(week: number) {
  return ROADMAP_PHASES.find((phase) => week >= phase.weekStart && week <= phase.weekEnd && phase.weekStart > 0) ?? ROADMAP_PHASES[0];
}
