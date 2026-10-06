# Cone Drill Builder — Cinematic Platform Architecture Image Prompt

**Version:** 1.0  
**Purpose:** Create a presentation-ready 16:9 architecture visual that explains how Cone Drill Builder is built and how the platform improves through athlete and business feedback.

> **Production rule:** Use the supplied deterministic SVG/PNG architecture board whenever labels and relationships must be exact. Use the cinematic image prompt below for mood, depth, and high-impact conceptual treatments—not as the source of truth for dense technical text.

## Final Prompt — Cinematic Concept Visual

```text
Create a premium 16:9 cinematic 3D platform-architecture visual for Cone Drill Builder, an elite sports-performance platform for athletes, coaches, and trainers.

Subject: a seven-stage illuminated build runway arranged left to right over a reflective midnight athletic-tech floor. The stages should visually communicate: 1) Brand and Content, 2) Drill Simulator, 3) Athlete Intelligence, 4) Coach and Team Network, 5) Revenue and Retention, 6) Sports Desk and Growth, and 7) Operations and Scale. Place a shared infrastructure foundation beneath the runway with five glowing modules: Identity and Access, Data and Analytics, AI and Media Compute, Commerce and Trust, and Delivery and Reliability. Include a closed feedback loop beneath the foundation: Capture → Learn → Guide → Improve.

Composition: widescreen 16:9 presentation architecture board. Use a clear three-lane hierarchy: top runway, middle foundation, bottom feedback loop. Use thick luminous connectors, directional arrows, grouped glass panels, isometric depth, subtle reflective surfaces, and generous margins. Make the seven build stages visually sequential with an obvious left-to-right progression. Keep all concepts legible as a diagram at a glance; use only short conceptual labels if any text is rendered. Preserve a clean safe margin around every edge.

Style: cinematic 3D athletic command center, obsidian and graphite base, polished translucent glass, brushed dark metal, electric lime as primary energy, signal cyan for data, violet for intelligence, restrained magenta for growth, cone orange for operations. Low atmospheric haze, shallow light bloom, precise rim lighting, premium film-grade contrast, subtle grid floor, athletic technology mood. Use 3D diagrams, visual charts, luminous outlines, icons, and modular glass architecture.

Text/content to render: Prefer no text or only short headings. The visual hierarchy must communicate the architecture without relying on dense text.

Constraints: original composition; no logos; no trademarked character imagery; no people, football teams, or brand marks; no browser chrome; no fake dashboard paragraphs; no unreadable tiny labels; no distorted arrows; no clutter. The result must feel high-end, strategic, and presentation-ready.
```

## Exact-Label Production Route

For investor decks, operating reviews, technical documentation, or anything requiring **correct names, arrows, and relationships**, use the deterministic architecture source:

- [`cinematic-neon-platform-architecture.mmd`](./cinematic-neon-platform-architecture.mmd) — editable relationship map
- `cinematic-platform-architecture.svg` — editable vector presentation board
- `cinematic-platform-architecture.png` — 2560 × 1440 presentation image

This prevents the failure mode where a visual model distorts stage names or reverses the feedback loop.

## Prompt Variables

| Variable | Default | Allowed change |
|---|---|---|
| `{{ratio}}` | `16:9` | `9:16` for Reels, `1:1` for social cards |
| `{{audience}}` | Investors, coaches, and product stakeholders | Replace with one primary audience |
| `{{level_of_text}}` | `No text or short headings only` | Use exact labels only in the deterministic route |
| `{{emphasis}}` | Seven-stage runway + feedback loop | Change to `foundation`, `athlete intelligence`, or `growth engine` |
| `{{palette}}` | Obsidian, lime, cyan, violet, magenta, cone orange | Keep lime as the dominant action color |

## Test Matrix

| Test | Input variation | Pass condition |
|---|---|---|
| Investor board | `{{emphasis}} = growth engine` | Revenue, distribution, operations visibly relate to the platform runway |
| Product board | `{{emphasis}} = athlete intelligence` | Simulator, video/assessment intelligence, and feedback loop remain central |
| Vertical teaser | `{{ratio}} = 9:16` | No critical diagram element sits in the top/bottom crop zones; one clear visual path remains |
| Exact architecture | Deterministic SVG route | All 7 stages, 5 foundation systems, and 4 feedback steps are accurately named and ordered |

## Lightweight Evaluation Rubric

Score each criterion from **0–2**. Release only at **8/10 or higher**.

| Criterion | 0 | 1 | 2 |
|---|---|---|---|
| Architecture hierarchy | No clear structure | Some grouping | Clearly readable runway, foundation, and loop |
| Stage flow | No sequence | Partial sequence | Obvious left-to-right seven-stage progression |
| Foundation relation | Missing | Decorative only | Clearly supports all stages |
| Feedback loop | Missing | Present but unclear | Closed, directional Capture → Learn → Guide → Improve loop |
| Brand fidelity | Generic or noisy | Partial palette match | Premium cinematic neon with disciplined lime/cyan hierarchy |

## Known Limitations

- Generative image tools can distort long labels, arrows, and dense relationship maps.
- The cinematic concept prompt is best for a **cover visual or narrative slide**.
- The vector architecture board is the preferred deliverable for accuracy, export, and reuse.
