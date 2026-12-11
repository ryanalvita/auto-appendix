#!/usr/bin/env node
// Checks a built site (dist/) against the shared SEO and structure rules.
// Usage: node scripts/verify.mjs [--dist dist] [--forbid "old.example.com,Old Name"]
// Run it from the site's root after `npm run build`. Exit code 1 if any check fails.
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const dist = opt("dist", "dist");
const forbid = (opt("forbid", "") || "").split(",").map((s) => s.trim()).filter(Boolean);

let failed = 0;
const pass = (m) => console.log(`PASS  ${m}`);
const fail = (m) => {
  failed++;
  console.log(`FAIL  ${m}`);
};
const check = (ok, m) => (ok ? pass(m) : fail(m));

if (!existsSync(dist)) {
  console.log(`FAIL  ${dist}/ not found. Run the build first.`);
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const read = (f) => readFileSync(f, "utf8");
const rel = (f) => "/" + relative(dist, f).replace(/index\.html$/, "").replace(/\\/g, "/");

// Domain: from CNAME.
const cnameFile = join(dist, "CNAME");
check(existsSync(cnameFile), "CNAME exists");
const domain = existsSync(cnameFile) ? read(cnameFile).trim() : "";
const origin = `https://${domain}`;

const isRedirect = (html) => /http-equiv="refresh"/i.test(html);
const pages = htmlFiles.filter((f) => !isRedirect(read(f)) && !f.endsWith("404.html"));
const redirects = htmlFiles.filter((f) => isRedirect(read(f)));

// Per-page checks.
for (const f of pages) {
  const html = read(f);
  const name = rel(f);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  check(h1s === 1, `${name}: exactly one <h1> (found ${h1s})`);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  check(!!title && title.length >= 10 && title.length <= 70, `${name}: title present, 10-70 chars (${title ? title.length : 0})`);
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  check(!!desc && desc.length >= 50 && desc.length <= 170, `${name}: meta description 50-170 chars (${desc ? desc.length : 0})`);
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  check(!!canonical && canonical.startsWith(origin + "/"), `${name}: canonical on ${origin} (${canonical})`);
  check(/property="og:image" content="https:\/\//.test(html), `${name}: og:image is an absolute URL`);
  check(/name="twitter:image"/.test(html), `${name}: twitter:image present`);
  check(/<html[^>]*lang="/.test(html), `${name}: <html lang> set`);
  if (/noindex/.test(html)) console.log(`INFO  ${name}: marked noindex`);
}

// JSON-LD.
const ld = (f) =>
  [...read(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
    try {
      return JSON.parse(m[1]);
    } catch {
      return null;
    }
  });
const faqPage = pages.find((f) => rel(f) === "/faq/");
for (const f of pages) {
  const items = ld(f);
  check(!items.includes(null), `${rel(f)}: all JSON-LD parses`);
  const types = items.filter(Boolean).map((i) => i["@type"]);
  if (rel(f) === "/") check(types.includes("WebApplication"), "/: WebApplication JSON-LD present");
  check(
    f === faqPage ? types.includes("FAQPage") : !types.includes("FAQPage"),
    `${rel(f)}: FAQPage JSON-LD ${f === faqPage ? "present" : "absent"} (only on /faq/)`,
  );
  if (f === faqPage) {
    const html = read(f);
    const faq = items.find((i) => i && i["@type"] === "FAQPage");
    const qs = (faq?.mainEntity || []).map((q) => q.name);
    const esc = (s) => s.replace(/&/g, "&amp;");
    const missing = qs.filter((q) => !html.includes(`>${q}`) && !html.includes(`>${esc(q)}`) && !html.includes(q));
    check(qs.length > 0 && missing.length === 0, `/faq/: ${qs.length} FAQ questions in JSON-LD all appear on the page`);
    const detailIds = new Set([...html.matchAll(/<details[^>]*\sid="([^"]+)"/g)].map((m) => m[1]));
    check(detailIds.size === qs.length, `/faq/: ${detailIds.size} <details> ids match ${qs.length} questions`);
  }
}

// Redirects: targets exist as FAQ ids or pages, and none are in the sitemap.
const sitemap = files.filter((f) => /sitemap-\d+\.xml$/.test(f)).map(read).join("\n");
const faqIds = faqPage ? new Set([...read(faqPage).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) : new Set();
for (const f of redirects) {
  const html = read(f);
  const target = (html.match(/url=([^"]+)"/) || [])[1] || "";
  const [path, hash] = target.split("#");
  const pageExists = pages.some((p) => rel(p) === path) || path === "/";
  check(pageExists, `${rel(f)} redirects to an existing page (${target})`);
  if (hash) check(faqIds.has(hash), `${rel(f)} target anchor #${hash} exists on /faq/`);
  check(!sitemap.includes(`${origin}${rel(f)}`), `${rel(f)} is not in the sitemap`);
}

// Root files.
check(files.some((f) => f.endsWith("sitemap-index.xml")), "sitemap-index.xml exists");
const robots = join(dist, "robots.txt");
check(existsSync(robots) && read(robots).includes(`Sitemap: ${origin}/sitemap-index.xml`), "robots.txt lists the sitemap on this domain");
const favicon = join(dist, "favicon.svg");
check(existsSync(favicon), "favicon.svg exists");
if (existsSync(favicon) && existsSync(join(dist, "index.html"))) {
  // The tab icon must be the accent color: compare it with the --h and --c on <html>.
  const style = read(join(dist, "index.html")).match(/<html[^>]*style="([^"]*)"/)?.[1] ?? "";
  const h = Number(style.match(/--h:\s*([\d.]+)/)?.[1]);
  const c = Number(style.match(/--c:\s*([\d.]+)/)?.[1] ?? 1);
  try {
    const { oklchToHex } = await import(pathToFileURL(join(process.cwd(), "src/lib/color.ts")).href);
    const want = oklchToHex(0.628, 0.199 * c, h);
    const got = read(favicon).match(/fill="(#[0-9a-fA-F]{6})"/)?.[1]?.toLowerCase();
    check(got === want, `favicon.svg color matches the accent (${got} vs ${want})`);
  } catch (e) {
    console.log(`INFO  favicon color not checked (${e.message})`);
  }
}
const og = join(dist, "og-image.png");
if (existsSync(og)) {
  const b = readFileSync(og);
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  check(w === 1200 && h === 630, `og-image.png is 1200x630 (${w}x${h})`);
} else fail("og-image.png exists");

// Text hygiene: em dashes and forbidden strings in the built pages and in src/.
const textFiles = [...htmlFiles, ...(existsSync("src") ? walk("src") : [])].filter((f) => !/\.(png|svg|mp4|woff2?)$/.test(f));
const dash = textFiles.filter((f) => read(f).includes("—"));
check(dash.length === 0, `no em dashes${dash.length ? ": " + dash.slice(0, 5).join(", ") : ""}`);
for (const word of forbid) {
  const hits = textFiles.filter((f) => read(f).toLowerCase().includes(word.toLowerCase()));
  check(hits.length === 0, `no leftover "${word}"${hits.length ? " in " + hits.slice(0, 5).join(", ") : ""}`);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
