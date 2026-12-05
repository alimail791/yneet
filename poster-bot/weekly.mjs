// Weekly promo posters → YNeet's Instagram + Facebook Page.
// Renders the coming Friday's YNeet poster, Sunday's ClassCoach poster and
// Wednesday's Tamil/Hindi poster (JPEG, 1080×1350) and sends them to www.yneet.in's backend, which posts each at 7 PM IST.
//
//   node weekly.mjs                     render + send the next Friday/Sunday posters
//   node weekly.mjs --no-upload         render only (files in out/)
//   node weekly.mjs --all               render every poster in both lists (preview)
//   node weekly.mjs --date 2026-12-03   pretend today is this date (IST)
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";
import { SITES, posterFor, captionFor, regionalFor, REGIONAL_DAY, REGIONAL_START } from "./posters.mjs";
import { posterHtml } from "./template.mjs";

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const POST_TIME = process.env.POSTER_TIME_IST || "19:00";
const OUT = path.resolve("out");

const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const publishAt = (d) => new Date(`${d}T${POST_TIME}:00+05:30`);

// The next Friday (YNeet) and Sunday (ClassCoach) whose 7 PM is still at least 30 min away.
function upcomingSlots(today) {
  const slots = [];
  for (const [site, s] of Object.entries(SITES)) {
    for (let n = 0; n < 8; n++) {
      const d = addDays(today, n);
      if (new Date(`${d}T00:00:00Z`).getUTCDay() !== s.day) continue;
      if (publishAt(d) - Date.now() < 30 * 60e3) continue;
      slots.push({ site, date: d });
      break;
    }
  }
  for (let n = 0; n < 8; n++) {
    const d = addDays(today, n);
    if (new Date(`${d}T00:00:00Z`).getUTCDay() !== REGIONAL_DAY || d < REGIONAL_START) continue;
    if (publishAt(d) - Date.now() < 30 * 60e3) continue;
    slots.push({ site: regionalFor(d).site, date: d, regional: true });
    break;
  }
  return slots.sort((a, b) => a.date.localeCompare(b.date));
}

async function render(browser, p, file) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  try {
    await page.setContent(posterHtml(p), { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.evaluate(() => window.layout());
    await page.screenshot({ path: file, type: "jpeg", quality: 92 }); // Instagram only accepts JPEG
  } finally { await page.close(); }
}

async function send(item) {
  const key = process.env.BOOKS_UPLOAD_KEY;
  if (!key) return console.log("BOOKS_UPLOAD_KEY not set — not sent (poster is in the run's artifacts).");
  const base = (process.env.RAISE_API || "https://raiseacademy-production.up.railway.app/api").replace(/\/$/, "");
  const meta = Buffer.from(JSON.stringify(item.meta)).toString("base64");
  const res = await fetch(`${base}/social-posters/upload`, {
    method: "PUT",
    headers: { "content-type": "image/jpeg", "x-upload-key": key, "x-poster-meta": meta },
    body: await readFile(item.file),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.message || `site responded ${res.status}`);
  console.log(`Queued ${item.meta.key}: ${j.note || "will post"} at ${j.publishAt}` +
    `${j.instagramConnected === false ? " — Instagram not connected" : ""}${j.facebookConnected === false ? " — Facebook Page not connected" : ""}`);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const today = opt("--date") || istToday();
  const items = [];
  if (flag("--all")) {
    for (const [site, s] of Object.entries(SITES)) s.list.forEach((_, i) => items.push({ site, date: addDays("2026-12-04", ({ yneet: 0, flystudies: 1, classcoach: 2 }[site]) + 7 * i) }));
    for (let i = 0; i < 8; i++) items.push({ date: addDays(REGIONAL_START, 7 * i), regional: true });
  } else {
    items.push(...upcomingSlots(today));
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
  const rendered = [];
  try {
    for (const s of items) {
      const p = s.regional ? regionalFor(s.date) : posterFor(s.site, s.date);
      const file = path.join(OUT, `${s.date}-${p.site}${p.lang ? `-${p.lang}` : ""}-${String(p.index + 1).padStart(2, "0")}.jpg`);
      await render(browser, p, file);
      const caption = captionFor(p);
      await writeFile(file.replace(/\.jpg$/, ".txt"), caption);
      rendered.push({ file, meta: { key: `${s.date}|${p.site}`, site: p.site, lang: p.lang || "en", date: s.date, label: p.label, audience: p.audience, caption, publishAt: publishAt(s.date).toISOString() } });
      console.log(`Rendered ${path.basename(file)} — ${p.siteName}${p.lang ? ` [${p.lang}]` : ""}: ${p.label} (${p.badge || `for ${p.audience}`})`);
    }
  } finally { await browser.close(); }

  if (flag("--no-upload") || flag("--all")) return console.log("Upload skipped.");
  let failed = 0;
  for (const r of rendered) {
    try { await send(r); } catch (e) { failed++; console.error(`Not sent ${r.meta.key}: ${e.message}`); }
  }
  if (failed) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
