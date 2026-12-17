import { describe, expect, it } from "vitest";
import { newsletterHtml } from "../../../shared/athleteHubNewsletterHtml";
import { NEWSLETTER_DESCRIPTION, NEWSLETTER_TITLE } from "./athleteHubNewsletter";

describe("newsletter initial HTML", () => {
  it("injects route-specific initial content and social metadata without changing script entrypoints", () => {
    const template = '<html><head><title>Old</title><meta name="description" content="Old" /><meta property="og:title" content="Old" /><meta property="og:description" content="Old" /></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>';
    const html = newsletterHtml(template, '<main><h1>The next rep.</h1></main>');
    expect(html).toContain(`<title>${NEWSLETTER_TITLE}</title>`);
    expect(html).toContain(`content="${NEWSLETTER_DESCRIPTION}"`);
    expect(html).not.toContain('content="Old"');
    expect(html).toContain('<div id="root"><main><h1>The next rep.</h1></main></div>');
    expect(html).toContain('src="/assets/app.js"');
    expect(html).toContain('rel="canonical" href="https://conedrill.com/athletehub-newsletter"');
    expect(html).toContain('property="og:image" content="https://conedrill.com/manus-storage/public/');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).not.toContain('manus.computer');
  });
});
