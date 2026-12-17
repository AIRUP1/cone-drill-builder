import { build } from "esbuild";
import { mkdtemp, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const temp = await mkdtemp(path.join(root, ".newsletter-build-"));
try {
  const entry = path.join(temp, "render.mjs");
  await build({
    stdin: { contents: 'import React from "react"; import { renderToString } from "react-dom/server"; import Newsletter from "./client/src/pages/AthleteHubNewsletter"; import { newsletterHtml } from "./shared/athleteHubNewsletterHtml"; export const render = (html) => newsletterHtml(html, renderToString(React.createElement(Newsletter)));', resolveDir: root, loader: "tsx" },
    bundle: true, platform: "node", format: "esm", packages: "external", outfile: entry,
    loader: { ".css": "empty" }, jsx: "automatic",
  });
  const { render } = await import(pathToFileURL(entry).href);
  const template = await readFile(path.join(root, "dist/public/index.html"), "utf8");
  const directory = path.join(root, "dist/public/athletehub-newsletter");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, "index.html"), render(template));
  console.log("AthleteHub newsletter: generated content-bearing HTML and route metadata.");
} finally { await rm(temp, { recursive: true, force: true }); }
