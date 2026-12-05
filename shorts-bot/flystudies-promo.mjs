// Weekly FlyStudies promo Short → Raise Academy's YouTube channel (same channel and
// secrets as the daily NEET Shorts). Uses the same weekly feature as the Saturday
// FlyStudies poster (poster-bot/posters.mjs), turned into a 20-second vertical video
// with original background music (music.mjs), and schedules it public on Saturday 12:00 IST.
//
//   node flystudies-promo.mjs                    next Saturday's video, render + upload
//   node flystudies-promo.mjs --no-upload        render only (out/)
//   node flystudies-promo.mjs --date 2026-12-12  a given Saturday (IST)
//   node flystudies-promo.mjs --all              render all 8 (preview, no upload)
import { mkdir, mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright-core";
import { posterFor, SITES } from "../poster-bot/posters.mjs";
import { writeMusic } from "./music.mjs";
import { uploadShort, youtubeConfigured } from "./youtube.mjs";

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const OUT = path.resolve("out");
const FPS = 30;
const PUBLISH_TIME = process.env.FLY_PUBLISH_TIME_IST || "12:00";
// Scenes (seconds): hook, sub line, 3 points, CTA. Music sections line up with them.
const T = { hook: 0, sub: 2.6, p1: 5, p2: 8, p3: 11, cta: 15, end: 20 };
const MUSIC_TIMELINE = { read: 5, countdown: 0, reveal: 3, explain: 7, cta: 5 };

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rich = (s) => esc(s).replace(/\*([\s\S]+?)\*/g, (_, x) => `<em>${x.replace(/\n/g, "</em><br><em>")}</em>`).replace(/\n/g, "<br>");
const plain = (s) => s.replace(/\*/g, "").replace(/\n/g, " ").replace(/\s+/g, " ").trim();
const LOGO = '<svg width="96" height="96" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0F1B2D" stroke="#F59E0B" stroke-width="1.5"/><path d="M9 52c5-6 10-8 15-6" fill="none" stroke="#93C5FD" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="1 4.5"/><path d="M11 31 53 12 43 50 32 41Z" fill="#F59E0B"/><path d="M32 41 53 12 27 37Z" fill="#B45309"/><path d="M27 37l5 4-3.5 7.5Z" fill="#FCD34D"/></svg>';

function html(p) {
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:1920px;overflow:hidden}
body{font-family:Poppins,"Noto Sans",sans-serif;color:#fff;background:linear-gradient(160deg,#0F1B2D 0%,#1E3A8A 100%);position:relative}
.orb{position:absolute;border-radius:50%;background:#F59E0B;opacity:.12}
.wrap{position:absolute;inset:0;padding:150px 80px 230px;display:flex;flex-direction:column}
.top{display:flex;align-items:center;gap:22px}.logo{font-weight:700;font-size:66px;letter-spacing:-1px}.logo b{color:#F59E0B}
.aud{display:inline-block;margin-top:70px;background:#F59E0B;color:#0F1B2D;font-weight:700;font-size:34px;padding:12px 30px;border-radius:999px;align-self:flex-start}
h1{font-weight:800;font-size:112px;line-height:1.05;letter-spacing:-2px;margin-top:34px}h1 em{font-style:normal;color:#F59E0B}
.sub{font-size:44px;line-height:1.3;font-weight:500;color:#DBEAFE;margin-top:34px}
.pts{margin-top:auto;display:flex;flex-direction:column;gap:26px}
.pt{background:#fff;color:#0F1B2D;border-radius:30px;padding:34px 38px;font-size:44px;font-weight:600;line-height:1.25;display:flex;gap:24px;align-items:flex-start;box-shadow:0 20px 40px rgba(0,0,0,.2)}
.pt i{flex:0 0 58px;height:58px;border-radius:50%;background:#1D4ED8;color:#fff;display:grid;place-items:center;font-style:normal;font-size:34px;font-weight:800}
.ctaw{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px;padding:80px;text-align:center;background:linear-gradient(160deg,#0F1B2D 0%,#1E3A8A 100%)}
.ctaw .big{font-size:92px;font-weight:800;line-height:1.1}.ctaw .big em{font-style:normal;color:#F59E0B}
.btn{background:#F59E0B;color:#0F1B2D;font-weight:800;font-size:60px;padding:34px 64px;border-radius:30px}
.url{font-size:72px;font-weight:700}.small{font-size:38px;color:#CBD5E1}
[data-at]{opacity:0}
</style></head><body>
<div class="orb" style="width:900px;height:900px;right:-360px;top:-300px"></div><div class="orb" style="width:600px;height:600px;left:-260px;bottom:-240px;opacity:.07"></div>
<div class="wrap">
  <div class="top" data-at="${T.hook}">${LOGO}<span class="logo">Fly<b>Studies</b></span></div>
  <span class="aud" data-at="${T.hook}">For ${esc(p.audience.toLowerCase())} · ${esc(p.label)}</span>
  <h1 id="h" data-at="${T.hook + 0.3}">${rich(p.headline)}</h1>
  <div class="sub" data-at="${T.sub}">${esc(p.sub)}</div>
  <div class="pts">${p.points.map((x, i) => `<div class="pt" data-at="${[T.p1, T.p2, T.p3][i]}"><i>✓</i><span>${esc(x)}</span></div>`).join("")}</div>
</div>
<div class="ctaw" data-at="${T.cta}">${LOGO.replace('width="96" height="96"', 'width="190" height="190"')}
  <div class="big">Study abroad,<br><em>done right.</em></div>
  <span class="btn">${esc(p.cta)}</span><div class="url">${esc(p.url)}</div><div class="small">Free to start · Link in description</div></div>
<script>
window.layout = () => { const h = document.getElementById("h"), w = document.querySelector(".wrap");
  document.querySelectorAll("[data-at]").forEach((e) => { e.style.opacity = 1; });
  for (let s = 112; s >= 60; s -= 4) { h.style.fontSize = s + "px"; if (w.scrollHeight <= w.clientHeight) break; } };
window.renderAt = (t) => document.querySelectorAll("[data-at]").forEach((e) => {
  const k = Math.max(0, Math.min(1, (t - Number(e.dataset.at)) / 0.4)); const ease = 1 - Math.pow(1 - k, 3);
  e.style.opacity = ease; e.style.transform = e.classList.contains("ctaw") ? "scale(" + (0.96 + 0.04 * ease) + ")" : "translateY(" + (40 * (1 - ease)) + "px)"; });
</script></body></html>`;
}

async function render(browser, p, outFile) {
  const dir = await mkdtemp(path.join(tmpdir(), "fly-"));
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.setContent(html(p), { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.evaluate(() => window.layout());
    // Animate 0.5 s after each element appears at 30 fps, hold the rest.
    const starts = [T.hook, T.sub, T.p1, T.p2, T.p3, T.cta];
    const shots = []; // [time, hold]
    for (let s = 0; s < starts.length; s++) {
      const a = starts[s]; const b = s + 1 < starts.length ? starts[s + 1] : T.end; const anim = Math.min(0.7, b - a);
      const n = Math.round(anim * FPS);
      for (let i = 0; i < n; i++) shots.push([a + i / FPS, 1 / FPS]);
      shots.push([a + anim, b - a - anim]);
    }
    const list = [];
    for (let i = 0; i < shots.length; i++) {
      const [t, hold] = shots[i];
      if (hold <= 0) continue;
      await page.evaluate((x) => window.renderAt(x), t);
      const f = path.join(dir, `f${String(i).padStart(4, "0")}.jpg`);
      await page.screenshot({ path: f, type: "jpeg", quality: 92 });
      list.push(`file '${f}'\nduration ${hold.toFixed(4)}`);
    }
    list.push(list.at(-1).split("\n")[0]); // concat needs the last frame twice
    await page.close();
    const listFile = path.join(dir, "frames.txt"); await writeFile(listFile, list.join("\n"));
    const music = path.join(dir, "music.wav"); await writeMusic(music, { subject: "Chemistry", timeline: MUSIC_TIMELINE });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", listFile, "-i", music,
      "-vf", `fps=${FPS},format=yuv420p`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-b:a", "128k",
      "-t", String(T.end), "-movflags", "+faststart", outFile]);
    return outFile;
  } finally { await rm(dir, { recursive: true, force: true }); }
}

const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
function nextSaturday(today) { // whose publish time is still at least 45 min away
  for (let n = 0; n < 8; n++) { const d = addDays(today, n); if (new Date(`${d}T00:00:00Z`).getUTCDay() === 6 && new Date(`${d}T${PUBLISH_TIME}:00+05:30`) - Date.now() > 45 * 60e3) return d; }
  return addDays(today, 7);
}

// Skip if this Saturday's video is already on the channel (marker in the description).
async function alreadyUploaded(marker) {
  try {
    const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: process.env.YT_CLIENT_ID, client_secret: process.env.YT_CLIENT_SECRET, refresh_token: process.env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
    const h = { authorization: `Bearer ${tok.access_token}` };
    const ch = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=contentDetails&mine=true", { headers: h })).json();
    const up = ch.items?.[0]?.contentDetails?.relatedPlaylists?.uploads; if (!up) return false;
    const pl = await (await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${up}`, { headers: h })).json();
    return (pl.items || []).some((x) => (x.snippet?.description || "").includes(marker));
  } catch (e) { console.log("Could not check earlier uploads:", e.message); return false; }
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const dates = flag("--all") ? Array.from({ length: SITES.flystudies.list.length }, (_, i) => addDays("2026-12-05", 7 * i)) : [opt("--date") || nextSaturday(istToday())];
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
  const made = [];
  try {
    for (const d of dates) {
      const p = posterFor("flystudies", d);
      const file = path.join(OUT, `flystudies-${d}.mp4`);
      await render(browser, p, file);
      made.push({ d, p, file }); console.log(`Rendered ${path.basename(file)} — ${p.label}`);
    }
  } finally { await browser.close(); }
  if (flag("--no-upload") || flag("--all")) return console.log("Upload skipped.");
  if (!youtubeConfigured()) return console.log("YT_* secrets not set — video kept as a run artifact.");
  for (const { d, p, file } of made) {
    const marker = `fs-promo:${d}`;
    if (await alreadyUploaded(marker)) { console.log(`Already uploaded for ${d}; skipping.`); continue; }
    const link = `https://www.flystudies.com/?utm_source=youtube&utm_medium=shorts&utm_campaign=weekly_promo`;
    const tags = ["FlyStudies", "StudyAbroad", "StudyAbroadIndia", "IndianStudents", ...p.tags];
    const r = await uploadShort(file, {
      title: `${plain(p.headline)} | FlyStudies #shorts`.slice(0, 100),
      description: [plain(p.headline), "", p.sub, "", ...p.points.map((x) => `✅ ${x}`), "", `👉 ${p.cta}: ${link}`, "",
        "FlyStudies is an AI study-abroad platform for Indian students, parents and consultants: course match with costs in rupees, SOP and document checks, applications and visa. A Raise Academy product.",
        "", tags.map((t) => `#${t}`).join(" "), "", marker].join("\n"),
      tags, publishAt: new Date(`${d}T${PUBLISH_TIME}:00+05:30`).toISOString(),
    });
    console.log(`Uploaded ${r.url} — public at ${r.publishAt || "now"}`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
