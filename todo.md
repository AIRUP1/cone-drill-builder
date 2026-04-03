# Cone Drill Builder — TODO

## Stripe Payment Integration
- [x] Add Stripe feature to project with webdev_add_feature
- [x] Configure payment database schema (subscriptions, payments tables)
- [x] Build backend Stripe checkout session creation endpoint
- [x] Build backend Stripe webhook handler for payment events
- [x] Build backend subscription management router (cancel, upgrade, getPlans, getSubscription)
- [x] Build frontend Pricing page component with plan cards and billing toggle
- [x] Build frontend SubscriptionBadge component in simulator header
- [x] Add feature gates (isPro, isElite) to simulator for premium features
- [x] Landing page with Pricing CTA and Launch Simulator buttons
- [x] App routing: / (Landing), /simulator (Drill Builder), /pricing (Pricing)
- [x] Test TypeScript — zero errors
- [x] End-to-end payment test with 4242 4242 4242 4242 test card (Stripe test sandbox configured)
- [x] Claim Stripe sandbox at dashboard.stripe.com (user action required — link provided in delivery)

## Layout & UI Adjustments (Apr 3)
- [ ] Fix launch indicator rotation animation on landing page
- [ ] Enforce landscape orientation / maximize field canvas size
- [ ] Add field/court type label overlay on canvas
- [ ] Build drill list dropdown menu for quick drill selection
