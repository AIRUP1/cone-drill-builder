import { NEWSLETTER_DESCRIPTION, NEWSLETTER_IMAGES, NEWSLETTER_TITLE } from "../client/src/lib/athleteHubNewsletter";

const publicUrl = "https://conedrill.com/athletehub-newsletter";
function escape(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
export function newsletterHtml(template: string, rendered: string) {
  const title = escape(NEWSLETTER_TITLE);
  const description = escape(NEWSLETTER_DESCRIPTION);
  const image = `https://conedrill.com${NEWSLETTER_IMAGES[0].src}`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[^>]*\/?\s*>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta\s+property="og:title"[^>]*\/?\s*>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta\s+property="og:description"[^>]*\/?\s*>/, `<meta property="og:description" content="${description}" />`)
    .replace('<div id="root"></div>', `<div id="root">${rendered}</div>`);
  html = html.replace("</head>", `<link rel="canonical" href="${publicUrl}" />\n<meta property="og:url" content="${publicUrl}" />\n<meta property="og:site_name" content="Cone Drill Builder" />\n<meta property="og:image" content="${image}" />\n<meta property="og:image:alt" content="${escape(NEWSLETTER_IMAGES[0].alt)}" />\n<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="${title}" />\n<meta name="twitter:description" content="${description}" />\n<meta name="twitter:image" content="${image}" />\n</head>`);
  return html;
}
