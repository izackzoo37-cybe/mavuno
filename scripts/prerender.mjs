// Pre-renders every route to static HTML after `vite build`, then writes
// sitemap.xml. Run by `npm run build`; no extra dependencies.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const SITE = "https://mavunomaizeflour.co.ke";

// Keep in step with the <Route> list in src/App.tsx.
const routes = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/about", priority: "0.8", changefreq: "monthly" },
  { path: "/product", priority: "0.9", changefreq: "monthly" },
  { path: "/quality-nutrition", priority: "0.8", changefreq: "monthly" },
  { path: "/manufacturing", priority: "0.7", changefreq: "monthly" },
  { path: "/recipes", priority: "0.8", changefreq: "monthly" },
  { path: "/news", priority: "0.7", changefreq: "weekly" },
  { path: "/where-to-buy", priority: "0.8", changefreq: "monthly" },
  { path: "/contact", priority: "0.7", changefreq: "yearly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms", priority: "0.3", changefreq: "yearly" },
];

const { render } = await import(
  pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href
);
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

// React 19 renders the page's <title>, <meta>, <link> and JSON-LD inline.
// Lift them out of the body and into <head>.
const HEAD_TAG =
  /<title>[\s\S]*?<\/title>|<meta\s[^>]*?(?:name|property)="[^"]+"[^>]*?\/?>|<link\s[^>]*?rel="canonical"[^>]*?\/?>|<script type="application\/ld\+json">[\s\S]*?<\/script>/g;

function renderPage(url) {
  let body = render(url);
  const tags = body.match(HEAD_TAG) ?? [];
  body = body.replace(HEAD_TAG, "");
  const head = tags
    .map((t) => t.replace(/^<(\w+)/, '<$1 data-prerendered=""'))
    .join("\n    ");

  return template
    .replace(/\s*<title>[\s\S]*?<\/title>/, "")
    .replace(/\s*<meta\s+name="description"[\s\S]*?\/>/, "")
    .replace("</head>", `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const report = [];
for (const r of routes) {
  const html = renderPage(r.path);
  // Netlify serves /about from about.html without adding a trailing slash.
  const file = r.path === "/" ? "index.html" : `${r.path.slice(1)}.html`;
  fs.writeFileSync(path.join(dist, file), html);
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "(none)";
  report.push(`${r.path.padEnd(20)} ${title}`);
}

// Real 404 page, served by Netlify with a 404 status for unknown paths.
fs.writeFileSync(path.join(dist, "404.html"), renderPage("/__not-found__"));

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) =>
      `  <url><loc>${SITE}${r.path}</loc><lastmod>${today}</lastmod><changefreq>${r.changefreq}</changefreq><priority>${r.priority}</priority></url>`
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);
fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });

console.log(`Pre-rendered ${routes.length} pages + 404:\n  ${report.join("\n  ")}`);
