// Builds sitemap.xml from the businesses table (public read) plus static pages.
// Used by the Vite build plugin and runnable directly: `node scripts/sitemap.mjs`.
import fs from "node:fs";
import path from "node:path";

export const SITE_URL = "https://www.discover-local.uk";
const TOWNS = ["grantham", "lincoln", "sleaford"];
const STATIC = ["", "/categories", "/local-guides", "/advertise", "/add-listing", "/about", "/contact", "/privacy", "/cookies", "/terms"];

const slugify = (c) => c.toLowerCase().replace(/\s+/g, "-").replace(/&/g, "and");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const readEnv = (root) => {
  const env = { ...process.env };
  try {
    for (const line of fs.readFileSync(path.join(root, ".env"), "utf8").split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?/);
      if (m && !env[m[1]]) env[m[1]] = m[2];
    }
  } catch { /* no .env */ }
  return env;
};

export async function buildSitemap(root = process.cwd()) {
  const env = readEnv(root);
  const url = env.VITE_SUPABASE_URL;
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing backend URL/key for sitemap");
  const res = await fetch(`${url}/rest/v1/businesses?select=slug,town,category&limit=5000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Sitemap fetch failed: ${res.status}`);
  const rows = await res.json();

  const towns = TOWNS.filter((t) => rows.some((r) => r.town === t));
  const urls = new Set();
  for (const t of towns.length ? towns : ["grantham"]) {
    for (const p of STATIC) urls.add(`${SITE_URL}/${t}${p}`);
    for (const c of new Set(rows.filter((r) => r.town === t).map((r) => r.category))) urls.add(`${SITE_URL}/${t}/category/${slugify(c)}`);
  }
  for (const r of rows) urls.add(`${SITE_URL}/${r.town}/business/${r.slug}`);

  // No <lastmod>: we have no reliable per-page content timestamps.
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls]
    .map((u) => `  <url><loc>${esc(u)}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const xml = await buildSitemap();
  fs.writeFileSync(path.join(process.cwd(), "public/sitemap.xml"), xml);
  console.log(`Wrote public/sitemap.xml (${xml.split("<url>").length - 1} URLs)`);
}
