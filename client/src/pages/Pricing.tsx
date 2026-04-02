// ============================================================
// Pricing Page — Cone Drill Builder
// Subscription tiers: Free | Pro | Elite
// ============================================================

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Zap, Crown, Star, ArrowLeft, CreditCard, Shield, RefreshCw } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const PLAN_ICONS = {
  free: <Star size={24} className="text-gray-400" />,
  pro: <Zap size={24} className="text-[#aaff00]" />,
  elite: <Crown size={24} className="text-yellow-400" />,
};

const PLAN_COLORS = {
  free: { border: "border-gray-700", bg: "bg-gray-900/60", badge: "bg-gray-700 text-gray-300", glow: "" },
  pro: { border: "border-[#aaff00]/50", bg: "bg-[#aaff00]/5", badge: "bg-[#aaff00]/20 text-[#aaff00]", glow: "shadow-[0_0_40px_rgba(170,255,0,0.15)]" },
  elite: { border: "border-yellow-400/50", bg: "bg-yellow-400/5", badge: "bg-yellow-400/20 text-yellow-400", glow: "shadow-[0_0_40px_rgba(250,204,21,0.15)]" },
};

export default function Pricing() {
  const [, navigate] = useLocation();
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const { data: plans } = trpc.stripe.getPlans.useQuery();
  const { data: subscription } = trpc.stripe.getSubscription.useQuery(undefined, {
    retry: false,
  });
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation();

  const handleUpgrade = async (planId: "pro" | "elite") => {
    setLoadingPlan(planId);
    try {
      const result = await createCheckout.mutateAsync({
        planId,
        billing,
        origin: window.location.origin,
      });
      if (result.checkoutUrl) {
        toast.info("Redirecting to secure checkout...");
        window.open(result.checkoutUrl, "_blank");
      }
    } catch (err) {
      toast.error("Please sign in to upgrade your plan");
      navigate("/simulator");
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentPlan = subscription?.plan ?? "free";

  const formatPrice = (cents: number, bil: "monthly" | "annual") => {
    if (cents === 0) return "Free";
    const dollars = cents / 100;
    if (bil === "annual") {
      return `$${(dollars / 12).toFixed(2)}/mo`;
    }
    return `$${dollars.toFixed(2)}/mo`;
  };

  const annualSavings = (monthly: number, annual: number) => {
    const monthlyCost = monthly * 12;
    const savings = monthlyCost - annual;
    return Math.round((savings / monthlyCost) * 100);
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] text-white overflow-x-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Back</span>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#aaff00] rounded flex items-center justify-center">
            <span className="text-black font-black text-xs">CD</span>
          </div>
          <span className="font-bold text-sm tracking-wider">CONE DRILL BUILDER</span>
        </div>
        <button
          onClick={() => navigate("/simulator")}
          className="text-sm text-[#aaff00] hover:text-[#ccff44] transition-colors font-medium"
        >
          Open Simulator →
        </button>
      </div>

      {/* Hero */}
      <div className="text-center pt-16 pb-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-[#aaff00]/10 border border-[#aaff00]/30 rounded-full px-4 py-1.5 mb-6"
        >
          <Zap size={14} className="text-[#aaff00]" />
          <span className="text-[#aaff00] text-xs font-semibold tracking-widest uppercase">Choose Your Plan</span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-black tracking-tight mb-4"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          UNLOCK ELITE
          <br />
          <span className="text-[#aaff00]">TRAINING TOOLS</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-lg max-w-xl mx-auto"
        >
          From free drills to AI-powered video analysis and full progression plans — upgrade when you're ready.
        </motion.p>

        {/* Billing Toggle */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-4 mt-8"
        >
          <button
            onClick={() => setBilling("monthly")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              billing === "monthly"
                ? "bg-[#aaff00] text-black"
                : "bg-white/10 text-gray-400 hover:text-white"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling("annual")}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
              billing === "annual"
                ? "bg-[#aaff00] text-black"
                : "bg-white/10 text-gray-400 hover:text-white"
            }`}
          >
            Annual
            <span className="bg-yellow-400 text-black text-xs font-bold px-2 py-0.5 rounded-full">
              SAVE 35%
            </span>
          </button>
        </motion.div>
      </div>

      {/* Plan Cards */}
      <div className="max-w-6xl mx-auto px-4 pb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {(plans ?? []).map((plan, i) => {
          const colors = PLAN_COLORS[plan.id as keyof typeof PLAN_COLORS];
          const isCurrentPlan = currentPlan === plan.id;
          const isPro = plan.id === "pro";
          const isElite = plan.id === "elite";
          const price =
            billing === "monthly" ? plan.priceMonthly : plan.priceAnnual;
          const savings =
            plan.priceMonthly > 0
              ? annualSavings(plan.priceMonthly, plan.priceAnnual)
              : 0;

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * i }}
              className={`relative rounded-2xl border ${colors.border} ${colors.bg} ${colors.glow} p-6 flex flex-col`}
            >
              {/* Popular badge */}
              {isPro && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-[#aaff00] text-black text-xs font-black px-4 py-1 rounded-full tracking-wider uppercase">
                    Most Popular
                  </span>
                </div>
              )}
              {isElite && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-yellow-400 text-black text-xs font-black px-4 py-1 rounded-full tracking-wider uppercase">
                    Best Value
                  </span>
                </div>
              )}

              {/* Plan header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {PLAN_ICONS[plan.id as keyof typeof PLAN_ICONS]}
                  <div>
                    <h3 className="font-black text-xl tracking-wide" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {plan.name.toUpperCase()}
                    </h3>
                    <p className="text-gray-400 text-xs">{plan.description}</p>
                  </div>
                </div>
                {isCurrentPlan && (
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${colors.badge}`}>
                    CURRENT
                  </span>
                )}
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">
                    {plan.priceMonthly === 0 ? "Free" : formatPrice(price, billing)}
                  </span>
                </div>
                {billing === "annual" && savings > 0 && (
                  <p className="text-green-400 text-xs mt-1">
                    Save {savings}% vs monthly · ${(plan.priceAnnual / 100).toFixed(0)}/year billed annually
                  </p>
                )}
                {plan.priceMonthly > 0 && billing === "monthly" && (
                  <p className="text-gray-500 text-xs mt-1">
                    Switch to annual and save {savings}%
                  </p>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((feature, fi) => (
                  <li key={fi} className="flex items-start gap-2.5 text-sm">
                    <Check size={15} className={isPro ? "text-[#aaff00] mt-0.5 shrink-0" : isElite ? "text-yellow-400 mt-0.5 shrink-0" : "text-gray-500 mt-0.5 shrink-0"} />
                    <span className={plan.id === "free" ? "text-gray-400" : "text-gray-200"}>{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              {plan.id === "free" ? (
                <button
                  onClick={() => navigate("/simulator")}
                  className="w-full py-3 rounded-xl border border-gray-600 text-gray-400 font-semibold text-sm hover:border-gray-400 hover:text-white transition-all"
                >
                  {isCurrentPlan ? "Current Plan" : "Get Started Free"}
                </button>
              ) : (
                <button
                  onClick={() => handleUpgrade(plan.id as "pro" | "elite")}
                  disabled={isCurrentPlan || loadingPlan === plan.id}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                    isCurrentPlan
                      ? "bg-gray-700 text-gray-400 cursor-default"
                      : isPro
                      ? "bg-[#aaff00] text-black hover:bg-[#ccff44] active:scale-95"
                      : "bg-yellow-400 text-black hover:bg-yellow-300 active:scale-95"
                  }`}
                >
                  {loadingPlan === plan.id ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : isCurrentPlan ? (
                    "Current Plan"
                  ) : (
                    <>
                      <CreditCard size={16} />
                      Upgrade to {plan.name}
                    </>
                  )}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Trust badges */}
      <div className="border-t border-white/10 py-10 px-4">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-8 text-gray-500 text-sm">
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-[#aaff00]" />
            <span>Secured by Stripe</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw size={16} className="text-[#aaff00]" />
            <span>Cancel anytime</span>
          </div>
          <div className="flex items-center gap-2">
            <CreditCard size={16} className="text-[#aaff00]" />
            <span>Test card: 4242 4242 4242 4242</span>
          </div>
        </div>
      </div>
    </div>
  );
}
