# Cone Drill Builder — Product requirements

Cone Drill Builder is a dark, tactical sports-performance platform for athletes, coaches, and trainers. Preserve its established React/tRPC architecture, sport assessment progression, team dashboards, drill simulator, courses, sports media, and architecture/roadmap pages. Existing implementation and completed history are tracked in `todo.md`.

## Access, billing, and privacy

Keep Manus OAuth, Stripe subscriptions, card-on-file, and promo entitlements unchanged. Do not restore Google OAuth or the removed Sports Analysis PDF integration. Named architecture snapshots remain admin-managed, frozen at creation, private by default, and shared only through expiring, hashed, revocable tokens. Recipient views remain read-only.

## 40-yard video analyzer

Integrate the user-supplied `FortyYardAnalyzer.tsx` as `/forty-yard-analyzer`, discoverable from the simulator's Performance menu, Performance Timer, and Video Analysis. Reuse Cone Drill's existing dark/lime styling with responsive controls and AIR AGENTS LLC attribution.

The analyzer opens a local video, provides single/five-frame stepping and a selectable playback fps, and lets the user mark first movement and torso crossings at 10, 20, 30, and 40 yards. Start and finish produce elapsed time; optional intermediate marks produce average interval speeds in ft/s and mph. Reject invalid/out-of-order marks rather than silently presenting misleading results. Allow resetting or clearing marks. Changing the video clears the current analysis.

Videos remain in the browser; there is no network upload, cloud persistence, automatic saving, video generation, rendering, publishing, or pose estimation. Validate local file type/size and display playback errors. Frame-rate estimation is optional, cancellable, bounded, and restores the original playback position/settings. Clearly distinguish encoded playback fps from camera capture fps; slow-motion timelines cannot produce real-world dash times without a normal-speed export. Video/manual timing is not official or certified timing, and fastest interval average is not instantaneous peak speed.

Preserve the uploaded historical NFL comparison values with primary-source links and a qualifier for Stallworth's 2002 NFL-reported time; do not claim a live leaderboard or uniformly certified data.

## Delivery constraints

Maintain the original repository, framework, database, and working files. No database/schema change is needed for local-only analysis. No new video production is authorized. Keep the route manifest synchronized, validate timing and lifecycle behavior with persistent tests, and verify mobile/desktop interaction before saving a checkpoint.
