// ============================================================
// Stripe Products & Pricing Configuration
// Cone Drill Builder — Premium Subscription Tiers
// ============================================================

export type PlanId = "free" | "pro" | "elite";

export interface PlanConfig {
  id: PlanId;
  name: string;
  description: string;
  priceMonthly: number; // in cents
  priceAnnual: number;  // in cents (per year)
  stripePriceIdMonthly: string | null;
  stripePriceIdAnnual: string | null;
  features: string[];
  videoCredits: number; // -1 = unlimited
  limits: {
    drills: number | "unlimited";
    customDrills: number | "unlimited";
    videoUploads: number | "unlimited";
    videoAnalysis: number | "unlimited";
    equipment: boolean;
    progression: boolean;
    shareLinks: boolean;
    exportPdf: boolean;
  };
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free",
    description: "Get started with core drills and field simulation",
    priceMonthly: 0,
    priceAnnual: 0,
    stripePriceIdMonthly: null,
    stripePriceIdAnnual: null,
    videoCredits: 3,
    features: [
      "10 standard cone drills",
      "3 sport field landscapes",
      "Basic athlete simulation",
      "3 video analysis credits",
      "Day/Night field lighting",
    ],
    limits: {
      drills: 10,
      customDrills: 0,
      videoUploads: 3,
      videoAnalysis: 3,
      equipment: false,
      progression: false,
      shareLinks: true,
      exportPdf: false,
    },
  },

  pro: {
    id: "pro",
    name: "Pro",
    description: "Full drill library, equipment overlays, and progression plans",
    priceMonthly: 1299, // $12.99/mo
    priceAnnual: 9900,  // $99/yr
    stripePriceIdMonthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID ?? null,
    stripePriceIdAnnual: process.env.STRIPE_PRO_ANNUAL_PRICE_ID ?? null,
    videoCredits: 20,
    features: [
      "All 20+ cone drills across 9 sports",
      "All 10 sport field landscapes",
      "Equipment overlays (Ladder, Hurdles, Sled, Prowler, Bands)",
      "Progression system (Beginner → Elite)",
      "Custom drill builder",
      "20 AI video analysis credits/month",
      "Unlimited video uploads",
      "Shareable drill links",
      "PDF drill card export",
    ],
    limits: {
      drills: "unlimited",
      customDrills: "unlimited",
      videoUploads: "unlimited",
      videoAnalysis: 20,
      equipment: true,
      progression: true,
      shareLinks: true,
      exportPdf: true,
    },
  },

  elite: {
    id: "elite",
    name: "Elite",
    description: "Unlimited everything — built for coaches and teams",
    priceMonthly: 2999, // $29.99/mo
    priceAnnual: 24900, // $249/yr
    stripePriceIdMonthly: process.env.STRIPE_ELITE_MONTHLY_PRICE_ID ?? null,
    stripePriceIdAnnual: process.env.STRIPE_ELITE_ANNUAL_PRICE_ID ?? null,
    videoCredits: -1, // unlimited
    features: [
      "Everything in Pro",
      "Unlimited AI video analysis",
      "Team management (up to 25 athletes)",
      "Priority support",
      "Early access to new drills & features",
      "Custom branding on drill cards",
      "Session analytics & athlete tracking",
    ],
    limits: {
      drills: "unlimited",
      customDrills: "unlimited",
      videoUploads: "unlimited",
      videoAnalysis: "unlimited",
      equipment: true,
      progression: true,
      shareLinks: true,
      exportPdf: true,
    },
  },
};

export const PLAN_ORDER: PlanId[] = ["free", "pro", "elite"];

export function getPlan(planId: string): PlanConfig {
  return PLANS[planId as PlanId] ?? PLANS.free;
}

export function isPlanAtLeast(userPlan: PlanId, requiredPlan: PlanId): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(requiredPlan);
}
