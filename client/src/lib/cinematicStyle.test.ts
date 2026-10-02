import { describe, expect, it } from "vitest";
import { CINEMATIC_ASSET_PROMPTS, CINEMATIC_NEON_PALETTE, CINEMATIC_STYLE_RULES, getCinematicColor } from "./cinematicStyle";

describe("cinematic neon style template", () => {
  it("defines a complete accessible production palette", () => {
    expect(CINEMATIC_NEON_PALETTE).toHaveLength(7);
    expect(getCinematicColor("Electric Lime")?.hex).toBe("#AAFF00");
    expect(CINEMATIC_NEON_PALETTE.every((token) => /^#[0-9A-F]{6}$/i.test(token.hex))).toBe(true);
  });

  it("includes reusable UI and visual production guidance", () => {
    expect(CINEMATIC_STYLE_RULES.map((rule) => rule.label)).toContain("Accessibility");
    expect(CINEMATIC_ASSET_PROMPTS.map((asset) => asset.ratio)).toEqual(expect.arrayContaining(["16:9", "1:1", "9:16"]));
    expect(CINEMATIC_ASSET_PROMPTS.every((asset) => asset.prompt.includes("no text"))).toBe(true);
  });
});
