import { describe, expect, it } from "vitest";
import { canCoachGiveFeedback, parseGoogleNewsRss } from "./sportsDeskRouter";

describe("Sports Desk feed parsing", () => {
  it("keeps valid publisher stories and assigns the requested section", () => {
    const xml = `<?xml version="1.0"?><rss><channel><item><title><![CDATA[Prep program wins regional title]]></title><link>https://example.com/prep-title</link><pubDate>Fri, 26 Sep 2026 10:00:00 GMT</pubDate><source>Example Sports</source></item><item><title>Missing link</title><source>Example Sports</source></item></channel></rss>`;
    expect(parseGoogleNewsRss(xml, "high_school")).toEqual([{
      section: "high_school",
      title: "Prep program wins regional title",
      url: "https://example.com/prep-title",
      source: "Example Sports",
      publishedAt: "Fri, 26 Sep 2026 10:00:00 GMT",
    }]);
  });
});

describe("clip feedback consent", () => {
  it("allows feedback only from a coach on an explicitly comment-enabled team share", () => {
    expect(canCoachGiveFeedback({ isCoach: true, sharePermission: "comment" })).toBe(true);
    expect(canCoachGiveFeedback({ isCoach: true, sharePermission: "view" })).toBe(false);
    expect(canCoachGiveFeedback({ isCoach: false, sharePermission: "comment" })).toBe(false);
    expect(canCoachGiveFeedback({ isCoach: false, sharePermission: null })).toBe(false);
  });
});
