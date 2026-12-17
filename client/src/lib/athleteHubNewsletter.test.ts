import { describe, expect, it } from "vitest";
import { ATHLETEHUB_URL, NEWSLETTER_FEATURES, NEWSLETTER_IMAGES, NEWSLETTER_SOURCE_NOTE, NEWSLETTER_SUBJECT, PROFILE_CHECKLIST, parseProfileChecklist } from "./athleteHubNewsletter";

describe("AthleteHub newsletter", () => {
  it("uses exactly the two requested independent campaign photos", () => {
    expect(NEWSLETTER_IMAGES).toHaveLength(2);
    expect(new Set(NEWSLETTER_IMAGES.map(image => image.src)).size).toBe(2);
    for (const image of NEWSLETTER_IMAGES) {
      expect(image.src).toMatch(/^\/manus-storage\/public\/.+\.webp$/);
      expect(image.alt).toMatch(/AI-generated/);
      expect(image.width).toBeGreaterThan(image.height);
    }
  });
  it("uses the verified AthleteHub domain and discloses discovery limits", () => {
    expect(ATHLETEHUB_URL).toBe("https://athletehub.social/");
    for (const feature of NEWSLETTER_FEATURES) expect(new URL(feature.href).origin).toBe("https://athletehub.social");
    expect(NEWSLETTER_FEATURES[2].action).toMatch(/does not guarantee/);
    expect(NEWSLETTER_SOURCE_NOTE).toMatch(/requires sign-in/);
    expect(NEWSLETTER_SUBJECT.length).toBeLessThan(50);
  });
  it.each([null, "", "not JSON", "null", "{}", '"bio"', '42'])("fails closed on invalid saved checklist %s", value => {
    expect(parseProfileChecklist(value)).toEqual([]);
  });
  it("restores only known IDs once, in the display order", () => {
    expect(parseProfileChecklist('["social","bogus","bio","bio",null,1,{"id":"stats"}]')).toEqual(["bio", "social"]);
    expect(parseProfileChecklist(JSON.stringify(PROFILE_CHECKLIST.map(item => item.id)))).toEqual(["bio", "stats", "highlights", "social"]);
  });
});
