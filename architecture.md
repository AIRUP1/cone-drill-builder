# Cone Drill Builder — Architecture

## Existing foundation

React 19, TypeScript, Tailwind 4, Wouter routes, Express 4, tRPC 11, Drizzle, and managed MySQL/TiDB. `server/_core/index.ts` serves the API and Vite in development, with the established production build through Vite/esbuild. `pnpm dev` is registered as the managed development command on port 3000. Authentication is Manus OAuth; billing is Stripe. These systems are unchanged by the analyzer integration.

The existing cinematic sports command-center visual system uses deep charcoal/green-black surfaces, electric lime `#AAFF00`, restrained cyan/amber accents, Barlow Condensed display typography, dark bordered panels, and accessible mobile controls. Reuse the platform's supplied visuals and components rather than generating new decorative media.

## 40-yard analyzer

`client/src/pages/FortyYardAnalyzer.tsx` adapts the supplied component into a dedicated public tool. `client/src/lib/fortyYardAnalyzer.ts` owns pure timing/speed calculations, chronological validation, file validation, bounded frame stepping, and cancellable playback-fps estimation. This module is covered by persistent Vitest tests; page markup is also checked.

A local `File` becomes an object URL for native HTML video playback; effect cleanup revokes it. No athlete media crosses the network. All marks exist only in React state and reset when switching clips. Optional fps estimation samples media timestamps, ends or times out, cancels callbacks/listeners, and restores playback position, mute, and rate. Browser seeking and callback sampling are explicitly approximate.

Navigation is additive: the Wouter route, simulator Performance feature menu, Performance Timer, and Video Analysis link to the tool. `client/public/manus-routes.json` lists the existing page routes and is synchronized with the route registry. No new dependency, schema migration, backend API, or billing change is required.

## Performance split report exports

`FortyYardReportControls.tsx` is embedded in the analyzer's Result section, with bounded optional metadata and one in-flight PDF/CSV download. `fortyYardReportExport.ts` captures a standalone report snapshot using the same `analyzeFortyMarks` calculations as the page. It owns eligibility validation, safe filenames, spreadsheet-safe UTF-8 CSV serialization, vector-text PDF layout/pagination through the existing lazily loaded jsPDF dependency, and object-URL download cleanup.

Export generation uses only timing and metadata values: no screenshots, video frame capture, network calls, backend service, or database writes. PDF text uses Latin-compatible substitutions with an explicit note when needed; CSV preserves original Unicode. Partial and complete runs share the same interval data while withholding full-run totals unless the finish is marked. Reports retain timing limits, local-only media behavior, and downstream file-sharing disclosure.

## AthleteHub promotional edition

`AthleteHubNewsletter.tsx` is an additive public Wouter route, linked from Sports Desk. Reuse the established charcoal/lime cinematic sports-tech design: Barlow Condensed editorial headings, inset issue labels, asymmetric feature spreads, two full-content campaign photos on perspective-tilted plates, smoked-glass borders, and restrained cyan/gold accent rails. Native text and keyboard controls stay above visual decoration. Motion is optional and honors `prefers-reduced-motion`; touch layouts do not depend on hover.

A small pure newsletter module owns verified feature copy, exactly two managed public image addresses, source URLs, and a versioned browser-local preparation checklist. Image generation uses the user's explicit `nano-banana-2` model; both original PNGs are separate deliverables, with uncropped WebP web encodings stored under immutable `public/` keys. The fictional campaign scenes are labeled conceptual, not screenshots or endorsements. The intended Canva workflow receives those same originals via direct raw-byte file upload and assembles an editable static email layout; the editable design is not yet confirmed. No video, additional decorative photos, database changes, external account creation, email sending, or billing/authentication changes are involved.

The newsletter alone receives content-bearing initial HTML: development renders its React component through Vite SSR, and `scripts/build-athletehub-newsletter.mjs` renders the same component into `dist/public/athletehub-newsletter/index.html` after the normal Vite/esbuild build. Shared `athleteHubNewsletterHtml.ts` injects route-specific title, description, canonical and social-preview metadata using the established public `conedrill.com` domain, never the request host. Other routes retain their existing serving behavior. The migrated server's missing production contract is completed with a pinned-pnpm Dockerfile, existing production entrypoint, and unauthenticated `/_app/health`; Stripe/Manus OAuth and database behavior are unchanged.

Canva AI generation reported `quota_exceeded`. The same two originals were uploaded successfully. The supported no-AI fallback is a direct raw-byte upload of a complete static newsletter PDF with separate vector text and original campaign images; its returned Canva design and editability must be verified before claiming companion completion. Do not publicly host private/generated files merely to satisfy Canva URL-import tools.

The explicit follow-up adds visible `conedrill.com` publisher links in the opening and footer, backed by a shared `CONE_DRILL_URL` constant. The static PDF companion also includes these two clickable website links. The two campaign images are preserved unchanged; no additional image or video generation is needed.

Canva completion remains pending: original photos and a PDF file were uploaded, but a file ID does not establish an editable design. The current connector requires reauthorization, and Canva AI generation previously reported insufficient credits. Until reconnection/import succeeds, deliver the completed static PDF without claiming an editable Canva design exists.
