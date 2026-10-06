# Cone Drill Builder — Cloud Asset Closeout & Next-Phase Plan

**Status date:** October 6, 2026  
**Planning constraint:** No new video rendering, video generation, video extension, or video-edit/export work is included in this phase.

> The generated media workspace is preserved as a completed cloud asset library. Product development now shifts to activation, athlete intelligence, coach workflows, growth, and operational readiness.

---

## 1. Final Cloud Asset Status

### Verified production inventory

| Asset group | Count | Verified state | Details |
|---|---:|---|---|
| Nano Banana 2 cinematic storyboard frames | 8 | Complete | 16:9 sports-campus keyframes in `frames/`, covering field ignition, simulator, athlete intelligence, coach/team, growth loop, drill library, secure platform, and final CTA. |
| Consistency reference images | 4 | Complete | Recurring athlete, coaching command center, closing field, and sports-campus visual anchors in `references/`. |
| Veo 3.1 scene files | 8 | Present and readable | Eight 1080p landscape MP4 files in `clips/`; each probes at **8.0 seconds**. Total runtime is **64 seconds**. |
| Charon narration spans | 8 | Complete | Eight WAV files in `audio/`, one per storyboard beat; cumulative narration runtime is approximately **69.1 seconds**. |
| Electronic stadium score | 1 | Complete | Instrumental WAV in `audio/`; runtime is **62.2 seconds**. |
| Platform Guide storyboard | 1 | Complete | Approved 60-second shot plan, narration, music arc, transitions, and visual system in `cone-drill-platform-guide-video-plan.md`. |

### Asset locations

| Asset class | Cloud path |
|---|---|
| Storyboard frames | `/home/ubuntu/video-assets/cone-platform-guide/frames/` |
| Visual references | `/home/ubuntu/video-assets/cone-platform-guide/references/` |
| Rendered scene files | `/home/ubuntu/video-assets/cone-platform-guide/clips/` |
| Narration and score | `/home/ubuntu/video-assets/cone-platform-guide/audio/` |
| Production blueprint | `/home/ubuntu/video-assets/cone-platform-guide/cone-drill-platform-guide-video-plan.md` |

### Rendering closeout

- **No video render job is active.**
- The original Veo 3.1 cloud asset files remain intact in the workspace.
- Two later re-render submissions for the secure-platform and growth-loop scenes reported insufficient generation credits. They were not retried, per the stop instruction.
- This next phase intentionally excludes: additional Veo/Nano Banana video creation, clip extensions, master edit assembly, subtitle burn-in, social cutdowns, and new video exports.

---

## 2. Work Completed Successfully Before Stop

1. **Defined the cinematic product narrative** from the Cone Drill Builder Platform Guide: eight connected sports-tech scenes, a consistent athlete, a real multi-sport performance-campus environment, and a clear ConeDrill.com close.
2. **Produced the Nano Banana 2 image system**: primary athlete, coach-command-center, closing-field, multi-sport campus, and the eight final storyboard keyframes.
3. **Produced the audio package**: eight Charon narration spans plus a purpose-built electronic stadium score.
4. **Created and retained the Veo 3.1 scene deliverables** in the cloud workspace, with eight readable 8-second MP4 files.
5. **Preserved the production specification**—shot order, narration, transition logic, sound direction, and continuity rules—so editing can be resumed later without regenerating creative direction.
6. **Improved the live product root page SEO**: added five focused meta keywords and a visible descriptive H2 that meets the stated character limit.
7. **Published the GitHub copyright attribution update** in `AIRUP1/AIR-BRAIN`: MIT license copyright holder changed to **AIR AGENTS LLC** in commit `20eb7a4`.

---

## 3. Next-Phase Product Goal

**Goal:** Make Cone Drill Builder easier to adopt, more measurable for athletes, more useful to coaches, and more discoverable to prospective teams—without investing in any new video rendering.

### Product principles

- **Field first:** the drill builder and mobile simulator remain the primary product experience.
- **Evidence, not noise:** every assessment, session, and coach action should improve a measurable athlete outcome.
- **Coach leverage:** team-level review, progression visibility, and structured feedback reduce manual work.
- **Conversion with trust:** pricing, access codes, profiles, saved payment methods, and onboarding should make account activation straightforward.
- **Text, data, and existing assets only:** this phase reuses existing media but produces no new rendered video.

---

## 4. 12-Week No-Rendering Roadmap

| Phase | Timing | Outcome | Primary owner | Success measures |
|---|---|---|---|---|
| 0. Asset governance and product baseline | Week 1 | Freeze the media workspace; define analytics, data quality, and release baseline. | Product + Engineering | Zero active media jobs; clean asset inventory; event taxonomy approved; baseline funnel measured. |
| 1. Activation and simulator usability | Weeks 2–4 | A new athlete can create a profile, select a sport, launch a drill, and record a session with minimal friction. | Product + Frontend | ≥70% of new users launch a simulator session; ≥40% save a first drill or assessment; mobile core-path success ≥95%. |
| 2. Athlete intelligence and progression | Weeks 5–7 | Assessments, benchmarks, personal records, and reminders produce a clear next-training recommendation. | Performance Product + Backend | ≥50% of assessed athletes complete a follow-up; benchmark coverage across priority sports; no broken reminder cadence. |
| 3. Coach and team operations | Weeks 8–10 | Coaches can view team trends, review athlete activity, and leave structured text feedback. | Coach Experience + Backend | Team roster dashboard live; coach feedback adoption; weekly active coach/team reporting. |
| 4. Growth, SEO, and commercial readiness | Weeks 11–12 | A public funnel connects search discovery, platform value, pricing, and access-code conversion. | Growth + Product | Homepage technical SEO pass; product-led sign-up funnel measurable; promo-code redemption and pricing conversion tracked. |

---

## 5. Prioritized Backlog

### P0 — Foundation and activation

| Work item | Why now | Acceptance criteria |
|---|---|---|
| Instrument activation funnel events | Product decisions need a trusted baseline. | Track landing visit, simulator launch, drill selected, profile complete, assessment saved, pricing viewed, access code redeemed, and subscription started. |
| Harden root-page technical SEO | The homepage now has keywords and an H2; complete the technical basics. | Canonical URL, robots.txt review, sitemap, Open Graph image validation, descriptive title/description review, and Lighthouse baseline recorded. |
| Create a guided first-session flow | Athletes should not face an empty simulator. | Sport selection → recommended starter drill → setup confirmation → session save → next action. |
| Unify profile entry points | Profile, access code, subscription, and assessment context should be discoverable. | One consistent account entry in desktop/mobile navigation with explicit profile, access, billing, and assessment links. |
| Preserve media assets without rendering | Prevent accidental rerendering or untracked asset sprawl. | Media workspace read-only by convention; inventory document retained; no generator job in scope. |

### P1 — Athlete intelligence

| Work item | Why now | Acceptance criteria |
|---|---|---|
| Improve assessment interpretation | Scores must translate into an actionable plan. | Every assessment result surfaces benchmark band, personal trend, drill recommendation, and retest cadence. |
| Age-group and gender benchmark calibration | Makes comparative guidance more relevant. | Benchmark profile visibly states sport, position where applicable, age range, and reference basis. |
| Drill-to-assessment training plans | Connect simulator use to performance needs. | An athlete can begin a recommended 2–4 week plan directly from an assessment result. |
| Reminder preference center | Support reminders without creating notification fatigue. | Users can choose cadence, opt out, and see their next scheduled assessment. |

### P2 — Coach and team operations

| Work item | Why now | Acceptance criteria |
|---|---|---|
| Coach team dashboard refinement | Move from single-athlete data to cohort decisions. | Team trend, attendance/activity, assessment status, and athlete drill adoption are visible in one view. |
| Structured coach feedback | Create a useful coaching record without video rendering. | Coaches can attach text feedback, categories, and next actions to an athlete or assessment. |
| Team permissions audit | Shared clips and team content require clear access boundaries. | Owner, coach, athlete, and viewer capabilities are defined, tested, and enforced. |
| Exportable coach report | Enables offline review and recruiting/training meetings. | Downloadable data-based report for assessment trend, training adherence, and coach feedback; no generated video needed. |

### P3 — Growth and revenue

| Work item | Why now | Acceptance criteria |
|---|---|---|
| Sport-specific landing content | Align discovery with athlete intent. | Publish SEO-ready entry pages for football/QB, defensive back, agility, and multisport performance. |
| Improve pricing-to-access flow | Access codes and subscriptions already exist; streamline activation. | One clear route from pricing or code to a confirmed activated plan and profile state. |
| Sports Desk editorial cadence | Reuse the existing Sports Desk platform without new video. | Weekly high school, college, and professional sports brief with sourced links and clear calls to relevant platform features. |
| Coach/academy outreach kit | Convert B2B conversations into pilots. | One-page product overview, pilot checklist, onboarding email sequence, and measurable pilot success criteria. |

---

## 6. Operating Cadence and Measurement

### Weekly product review

| Review area | Core measures |
|---|---|
| Acquisition | Landing sessions, organic impressions, click-through rate, landing-to-simulator rate. |
| Activation | Profile completion, first drill launch, first saved drill, first assessment saved. |
| Engagement | Weekly active athletes, completed training sessions, drills per athlete, assessment follow-up completion. |
| Coach value | Active coaches, teams with weekly review, feedback items per active athlete, roster assessment coverage. |
| Revenue | Pricing views, access-code attempts, successful redemptions, trial-to-paid conversion, churn reason tagging. |
| Reliability | Error rate, auth success rate, page performance, failed reminder jobs, permission-denied anomalies. |

### Product quality gates

- No new media generation or rendering ticket may be added to the next-phase sprint board.
- TypeScript, relevant Vitest suites, and mobile/desktop visual checks must pass before a release checkpoint.
- New public content must include source review, title/description, a primary heading, and a crawlability check.
- New team features require role/permission tests before release.

---

## 7. First Sprint Recommendation

**Sprint theme:** `Activate → Assess → Return`

1. Instrument the activation funnel and establish dashboard baselines.
2. Build a guided athlete first-session experience from sport selection to saved session.
3. Add assessment result recommendations and a visible retest date.
4. Complete homepage SEO technical follow-through: canonical, sitemap, robots, and metadata QA.
5. Audit mobile navigation so profile, assessment, pricing, and simulator are available in two taps or fewer.

**Definition of success:** A new athlete can arrive from search, understand the platform, enter the simulator, save a session, complete an assessment, and know exactly what to do next—all without any new video being rendered.
