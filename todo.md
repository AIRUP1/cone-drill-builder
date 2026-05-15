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
- [x] Fix launch indicator rotation animation on landing page
- [x] Enforce landscape orientation / maximize field canvas size
- [x] Add field/court type label overlay on canvas
- [x] Build drill list dropdown menu for quick drill selection

## Media Gallery Feature (May 2026)
- [x] Add media_items table to drizzle/schema.ts and run pnpm db:push
- [x] Create server/mediaRouter.ts with upload/list/get/update/delete/stats procedures
- [x] Register mediaRouter in server/routers.ts
- [x] Build client/src/pages/MediaGallery.tsx with drag-and-drop upload, camera capture, grid view, lightbox, filters, edit modal, delete confirm, stats bar
- [x] Add /media-gallery route to client/src/App.tsx
- [x] Add "Media" nav button (Camera icon) to simulator header in Home.tsx
- [x] Write vitest tests for media router (server/media.test.ts — 45 tests)
- [x] All 112 tests passing across 6 test files
