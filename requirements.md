# Cone Drill Builder — Product requirements

Cone Drill Builder is a dark, tactical sports-performance platform for athletes, coaches, and trainers. Preserve its established React/tRPC architecture, sport assessment progression, team dashboards, drill simulator, courses, sports media, and architecture/roadmap pages. Existing implementation and completed history are tracked in `todo.md`.

## Access, billing, and privacy

Keep Manus OAuth, Stripe subscriptions, card-on-file, and promo entitlements unchanged. Do not restore Google OAuth or the removed Sports Analysis PDF integration. Named architecture snapshots remain admin-managed, frozen at creation, private by default, and shared only through expiring, hashed, revocable tokens. Recipient views remain read-only.

## 40-yard video analyzer

Integrate the user-supplied `FortyYardAnalyzer.tsx` as `/forty-yard-analyzer`, discoverable from the simulator's Performance menu, Performance Timer, and Video Analysis. Reuse Cone Drill's existing dark/lime styling with responsive controls and AIR AGENTS LLC attribution.

The analyzer opens a local video, provides single/five-frame stepping and a selectable playback fps, and lets the user mark first movement and torso crossings at 10, 20, 30, and 40 yards. Start and finish produce elapsed time; optional intermediate marks produce average interval speeds in ft/s and mph. Reject invalid/out-of-order marks rather than silently presenting misleading results. Allow resetting or clearing marks. Changing the video clears the current analysis.

Videos remain in the browser; there is no network upload, cloud persistence, automatic saving, video generation, rendering, publishing, or pose estimation. Validate local file type/size and display playback errors. Frame-rate estimation is optional, cancellable, bounded, and restores the original playback position/settings. Clearly distinguish encoded playback fps from camera capture fps; slow-motion timelines cannot produce real-world dash times without a normal-speed export. Video/manual timing is not official or certified timing, and fastest interval average is not instantaneous peak speed.

Preserve the uploaded historical NFL comparison values with primary-source links and a qualifier for Stallworth's 2002 NFL-reported time; do not claim a live leaderboard or uniformly certified data.

## Performance split report exports

The 40-yard analyzer provides browser-generated PDF and CSV downloads from the current results. Capture marks, playback fps, source filename, export timestamp, and optional athlete/team/notes together when the user clicks. Include marked video timestamps, estimated frame indexes, elapsed-from-start times, actual interval durations, average speeds in ft/s and mph, and timing/privacy limitations. PDFs use Cone Drill Builder and AIR AGENTS LLC branding; CSV retains numerical precision and safely quotes text while neutralizing spreadsheet formulas.

Require valid chronological marks and at least one interval beginning from a marked start. Allow partial reports with available intervals, explicitly labeled partial and without fabricated 40-yard totals or full-run speeds. Only start-plus-finish enables complete-run summary. Missing intermediate marks produce real longer-distance intervals, never invented ten-yard splits. Disable exports during fps estimation or unusable playback, show generation/download status and failures, and avoid duplicate in-flight exports. Optional metadata is bounded. CSV preserves Unicode labels; PDFs disclose Latin-compatible substitutions where necessary. Reports do not include video frames, media blobs/URLs, cloud uploads, automatic saves, or pose analysis. Downloaded reports can be shared independently and do not update after later edits.

## Delivery constraints

Maintain the original repository, framework, database, and working files. No database/schema change is needed for local-only analysis. No new video production is authorized. Keep the route manifest synchronized, validate timing and lifecycle behavior with persistent tests, and verify mobile/desktop interaction before saving a checkpoint.

## AthleteHub promotional newsletter

Add a cinematic interactive AthleteHub promotional edition at `/athletehub-newsletter`, linked from Sports Desk, using exactly two new Nano Banana 2 visuals inspired by the user's supplied black/lime sports references. Include an editable Canva newsletter companion using those same two images. Preserve Cone Drill Builder branding and AIR AGENTS LLC copyright. Include visible, clickable `conedrill.com` publisher links in the interactive newsletter and static companion while retaining AthleteHub as the featured platform. Do not generate video or imply that fictional campaign people, conceptual interfaces, teams, or reference brands endorse AthleteHub.

Ground copy in the current public content at `https://athletehub.social/`: athlete bios/stats/highlights/social links, media gallery, and scout discovery. Do not copy unverified counts, rankings, recruiting claims, or stale news. Use real AthleteHub links and distinguish potential discovery from guaranteed outcomes; profile creation requires sign-in. Keep Sports Desk's existing current news and DFW Texas Spotlight available through a visible link rather than inventing new stories or local affiliations.

Provide responsive 3D perspective/tilt, accessible chapter navigation and interactive feature selection, optional browser-local profile-preparation checklist, and reduced-motion support. The checklist never uploads or registers an athlete. Web interaction must not be represented as working inside an email client. No campaign sending, Mailchimp automation, or new subscription capture is requested. Canva remains an editable static companion; email distribution requires a verified sender address and unsubscribe link in the provider before sending.
