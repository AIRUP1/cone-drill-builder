// ============================================================
// Stripe Payment Router
// Cone Drill Builder -- Checkout, Webhooks, Subscriptions
// ============================================================

import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { subscriptions, paymentHistory } from "../drizzle/schema";
import { PLANS, getPlan, type PlanId } from "./stripeProducts";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2026-03-25.dahlia",
});

// -- DB helpers ----------------------------------------------

async function getOrCreateSubscription(userOpenId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const existing = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userOpenId, userOpenId))
    .limit(1);

  if (existing.length > 0) return existing[0];

  await db.insert(subscriptions).values({
    userOpenId,
    plan: "free",
    status: "active",
    videoCredits: 3,
  });

  const created = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userOpenId, userOpenId))
    .limit(1);

  return created[0];
}

async function updateSubscription(
  userOpenId: string,
  updates: Partial<typeof subscriptions.$inferInsert>
) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(subscriptions)
    .set(updates)
    .where(eq(subscriptions.userOpenId, userOpenId));
}

async function logPayment(
  userOpenId: string,
  stripePaymentId: string,
  plan: string,
  amountCents: number,
  currency: string,
  status: "succeeded" | "failed" | "refunded"
) {
  const db = await getDb();
  if (!db) return;
  await db.insert(paymentHistory).values({
    userOpenId,
    stripePaymentId,
    plan,
    amountCents,
    currency,
    status,
  });
}

// -- tRPC Router ---------------------------------------------

export const stripeRouter = router({
  /** Get the current user's subscription status */
  getSubscription: protectedProcedure.query(async ({ ctx }) => {
    const sub = await getOrCreateSubscription(ctx.user.openId);
    const plan = getPlan(sub.plan);
    return {
      ...sub,
      planConfig: plan,
    };
  }),

  /** Get the user's payment history */
  getPaymentHistory: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];
    return db
      .select()
      .from(paymentHistory)
      .where(eq(paymentHistory.userOpenId, ctx.user.openId))
      .orderBy(paymentHistory.createdAt);
  }),

  /** Create a Stripe Checkout session for a subscription upgrade */
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        planId: z.enum(["pro", "elite"]),
        billing: z.enum(["monthly", "annual"]),
        origin: z.string().url(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const plan = PLANS[input.planId];
      const priceId =
        input.billing === "monthly"
          ? plan.stripePriceIdMonthly
          : plan.stripePriceIdAnnual;

      // If no Stripe price ID configured, create a one-time price on the fly (test mode)
      let resolvedPriceId = priceId;
      if (!resolvedPriceId) {
        const amount =
          input.billing === "monthly" ? plan.priceMonthly : plan.priceAnnual;
        const stripePrice = await stripe.prices.create({
          unit_amount: amount,
          currency: "usd",
          recurring:
            input.billing === "monthly"
              ? { interval: "month" }
              : { interval: "year" },
          product_data: {
            name: `Cone Drill Builder -- ${plan.name} (${input.billing})`,
          },
        });
        resolvedPriceId = stripePrice.id;
      }

      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        payment_method_types: ["card"],
        line_items: [{ price: resolvedPriceId, quantity: 1 }],
        client_reference_id: ctx.user.id.toString(),
        customer_email: ctx.user.email ?? undefined,
        allow_promotion_codes: true,
        metadata: {
          user_id: ctx.user.id.toString(),
          user_open_id: ctx.user.openId,
          customer_email: ctx.user.email ?? "",
          customer_name: ctx.user.name ?? "",
          plan_id: input.planId,
          billing: input.billing,
        },
        success_url: `${input.origin}/simulator?payment=success&plan=${input.planId}`,
        cancel_url: `${input.origin}/pricing?payment=canceled`,
      });

      return { checkoutUrl: session.url };
    }),

  /** Cancel the user's active subscription */
  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const sub = await getOrCreateSubscription(ctx.user.openId);
    if (sub.stripeSubscriptionId) {
      await stripe.subscriptions.cancel(sub.stripeSubscriptionId);
    }
    await updateSubscription(ctx.user.openId, {
      plan: "free",
      status: "canceled",
      stripeSubscriptionId: null,
      videoCredits: 3,
    });
    return { success: true };
  }),

  /** Get all available plans for the pricing page */
  getPlans: publicProcedure.query(() => {
    return Object.values(PLANS);
  }),
});

// -- Stripe Webhook Handler (raw Express route) ---------------

export async function handleStripeWebhook(
  req: import("express").Request,
  res: import("express").Response
) {
  const sig = req.headers["stripe-signature"] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[Stripe Webhook] Signature verification failed:", message);
    return res.status(400).send(`Webhook Error: ${message}`);
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Stripe Webhook] Test event detected, returning verification response");
    return res.json({ verified: true });
  }

  console.log(`[Stripe Webhook] Event: ${event.type} | ${event.id}`);

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userOpenId = session.metadata?.user_open_id;
        const planId = (session.metadata?.plan_id ?? "free") as PlanId;
        const billing = session.metadata?.billing ?? "monthly";

        if (!userOpenId) break;

        const plan = getPlan(planId);
        const amount =
          billing === "monthly" ? plan.priceMonthly : plan.priceAnnual;

        await updateSubscription(userOpenId, {
          plan: planId,
          status: "active",
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          stripePriceId: session.metadata?.price_id ?? null,
          videoCredits: plan.videoCredits,
          currentPeriodEnd: null,
        });

        await logPayment(
          userOpenId,
          session.payment_intent as string ?? session.id,
          planId,
          amount,
          "usd",
          "succeeded"
        );
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const db = await getDb();
        if (!db) break;

        const existing = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubscriptionId, sub.id))
          .limit(1);

        if (existing.length > 0) {
          const statusMap: Record<string, "active" | "canceled" | "past_due" | "trialing" | "incomplete"> = {
            active: "active",
            canceled: "canceled",
            past_due: "past_due",
            trialing: "trialing",
            incomplete: "incomplete",
          };
          await updateSubscription(existing[0].userOpenId, {
            status: statusMap[sub.status] ?? "active",
            currentPeriodEnd: (sub as unknown as { current_period_end?: number }).current_period_end
              ? ((sub as unknown as { current_period_end: number }).current_period_end * 1000)
              : null,
          });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const db = await getDb();
        if (!db) break;

        const existing = await db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.stripeSubscriptionId, sub.id))
          .limit(1);

        if (existing.length > 0) {
          await updateSubscription(existing[0].userOpenId, {
            plan: "free",
            status: "canceled",
            stripeSubscriptionId: null,
            videoCredits: 3,
          });
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        const db = await getDb();
        if (!db) break;

        if (invoice.customer) {
          const existing = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.stripeCustomerId, invoice.customer as string))
            .limit(1);

          if (existing.length > 0) {
            await updateSubscription(existing[0].userOpenId, {
              status: "past_due",
            });
          }
        }
        break;
      }

      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }
  } catch (err) {
    console.error("[Stripe Webhook] Handler error:", err);
    return res.status(500).json({ error: "Webhook handler failed" });
  }

  return res.json({ received: true });
}
