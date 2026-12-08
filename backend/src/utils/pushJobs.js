// Scheduled push notifications (India time):
//   07:00  Question of the Day                       → everyone with notifications on
//   18:00  "2 days left" / "ends tomorrow"          → free-trial users
//   17:00  Mon: Concept Map Monday · Wed: new Brain Teaser (Class 6–8) · Fri: Ask YNeet Friday
//   19:00  "Today's 60-Second Sprint is waiting"     → anyone who hasn't played today
//   19:05  Thu: Brain Teaser answer is out           → students who answered
//   08:00 Sun / 19:30 Sat / 18:30 Mon: All-India NEET Mock (live / tomorrow / results)
//   20:30  "Keep your streak" / "Your practice waits" → anyone who hasn't opened YNeet today
// A minute ticker checks the clock; push.job_runs makes each job run once a day,
// even across redeploys. A job only starts inside its 2-hour window, so a late
// deploy never sends a morning push at lunchtime.
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const push = require("./push");

const IST_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const istNow = () => new Date(Date.now() + IST_MS);
const istDay = () => istNow().toISOString().slice(0, 10);
const istMinutes = () => { const d = istNow(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const startOfIstToday = () => new Date(Date.parse(`${istDay()}T00:00:00Z`) - IST_MS);

const short = (s, n) => { const t = String(s || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };

async function qotdJob() {
  const { questionFor } = require("../controllers/publicExtrasController")._internal;
  const q = await questionFor(istDay());
  if (!q) return;
  const rows = await push.allSubscriptions();
  const r = await push.sendTo(rows, {
    title: `Question of the Day · ${q.subject}`,
    body: short(q.question, 140),
    url: "/qotd",
    tag: "qotd",
  });
  console.log(`[push] QOTD: ${JSON.stringify(r)}`);
}

async function streakJob() {
  const rows = await push.allSubscriptions();
  if (!rows.length) return;
  const ids = [...new Set(rows.map((r) => r.user_id))];
  const streaks = await prisma.streak.findMany({ where: { userId: { in: ids } }, select: { userId: true, current: true, lastActive: true } });
  const byUser = new Map(streaks.map((s) => [s.userId, s]));
  const today = startOfIstToday();
  const r = await push.sendTo(rows, (row) => {
    const s = byUser.get(row.user_id);
    if (s && new Date(s.lastActive) >= today) return null; // already studied today
    if (s && s.current >= 2) {
      return { title: `Don't lose your ${s.current}-day streak`, body: "A few questions tonight keeps it going. It takes 5 minutes.", url: "/", tag: "streak" };
    }
    return { title: "Your NEET practice is waiting", body: "Solve 10 questions before you sleep. Small steps every day add up.", url: "/", tag: "streak" };
  });
  console.log(`[push] streak: ${JSON.stringify(r)}`);
}

// Free 7-day trial: a push 2 days before the end and 1 day before (India calendar days).
async function trialEndingJob() {
  const { endingTrials } = require("./trialReminders");
  const subs = await endingTrials();
  if (!subs.length) return;
  const left = new Map(subs.map((s) => [s.userId, s.left]));
  const rows = (await push.allSubscriptions()).filter((r) => left.has(r.user_id));
  const r = await push.sendTo(rows, (row) => left.get(row.user_id) === 1
    ? { title: "Your free trial ends tomorrow", body: "Take one more full mock today, then pick a plan to keep everything open.", url: "/pricing", tag: "trial" }
    : { title: "2 days left in your free trial", body: "Take a full mock test now and see how ready you are.", url: "/mock", tag: "trial" });
  console.log(`[push] trial ending: ${JSON.stringify(r)}`);
}

async function sprintJob() {
  const S = require("./sprint");
  await S.ensureTables();
  const day = istDay();
  const played = new Set((await prisma.$queryRaw`SELECT user_id FROM sprint.plays WHERE day = ${day} AND finished_at IS NOT NULL`).map((r) => r.user_id));
  const rows = (await push.allSubscriptions()).filter((r) => !played.has(r.user_id));
  const r = await push.sendTo(rows, {
    title: "Today's 60-Second Sprint is waiting",
    body: "5 questions, 60 seconds. See where you rank today.",
    url: "/sprint",
    tag: "sprint",
  });
  console.log(`[push] sprint: ${JSON.stringify(r)}`);
}

// Monday 5 PM: this week's concept map, to students in each group that has one today.
async function conceptMapJob() {
  const W = require("./weekly");
  if (W.dow(istDay()) !== 1) return;
  await W.ensureTables();
  const maps = await prisma.$queryRaw`SELECT grp, subject, data->>'title' AS title FROM weekly.concept_maps WHERE status = 'approved' AND publish_on = ${istDay()}`;
  if (!maps.length) return;
  const byGrp = new Map(maps.map((m) => [m.grp, m]));
  const rows = await push.allSubscriptionsWithClass();
  const r = await push.sendTo(rows, (row) => {
    const m = byGrp.get(W.groupFor(row.cls || "12th"));
    return m ? { title: `Concept Map Monday: ${m.title}`, body: `The whole chapter on one page. Revise ${m.subject} in 5 minutes.`, url: "/maps", tag: "map" } : null;
  });
  console.log(`[push] concept map: ${JSON.stringify(r)}`);
}

// Wednesday 5 PM: the new Brain Teaser, to Class 6–8 students.
async function teaserJob() {
  const W = require("./weekly");
  if (W.dow(istDay()) !== 3) return;
  await W.ensureTables();
  const t = (await prisma.$queryRaw`SELECT id FROM weekly.teasers WHERE status = 'approved' AND publish_on = ${istDay()}`)[0];
  if (!t) return;
  const rows = (await push.allSubscriptionsWithClass()).filter((r) => W.TEASER_CLASSES.includes(r.cls));
  const r = await push.sendTo(rows, { title: "New Brain Teaser: who am I?", body: "3 clues, 4 choices. Lock your answer before Thursday 7 PM.", url: "/teaser", tag: "teaser" });
  console.log(`[push] teaser: ${JSON.stringify(r)}`);
}

// Thursday 7 PM: answer reveal, to everyone who answered yesterday's teaser.
async function teaserRevealJob() {
  const W = require("./weekly");
  const yesterday = W.addDays(istDay(), -1);
  await W.ensureTables();
  const t = (await prisma.$queryRaw`SELECT id FROM weekly.teasers WHERE status = 'approved' AND publish_on = ${yesterday}`)[0];
  if (!t) return;
  const users = new Set((await prisma.$queryRaw`SELECT user_id FROM weekly.teaser_answers WHERE teaser_id = ${t.id}`).map((x) => x.user_id));
  const rows = (await push.allSubscriptions()).filter((r) => users.has(r.user_id));
  const r = await push.sendTo(rows, { title: "Brain Teaser answer is out", body: "Were you right? See the answer and how many got it.", url: "/teaser", tag: "teaser" });
  console.log(`[push] teaser reveal: ${JSON.stringify(r)}`);
}

// Friday 5 PM: this week's featured Ask YNeet answer, to everyone with reminders on.
async function askFridayJob() {
  const D = require("./doubts");
  await D.ensureTables();
  const d = (await prisma.$queryRaw`SELECT subject, question FROM doubts.items WHERE status = 'answered' AND featured_on = ${istDay()} LIMIT 1`)[0];
  if (!d) return;
  const rows = await push.allSubscriptions();
  const r = await push.sendTo(rows, { title: `Ask YNeet Friday · ${d.subject}`, body: short(d.question, 120), url: "/ask", tag: "ask" });
  console.log(`[push] ask friday: ${JSON.stringify(r)}`);
}

// All-India NEET Mock (free, every Sunday): Saturday evening heads-up, Sunday
// morning "live now", Monday evening "results are out". Class 9–Dropper only.
async function allIndiaJob(kind) {
  const A = require("./allIndia");
  const d = A.dow(istDay());
  const want = { eve: 6, live: 0, result: 1 }[kind];
  if (d !== want) return;
  const rows = (await push.allSubscriptionsWithClass()).filter((r) => !A.isJuniorClass(r.cls));
  const msg = {
    eve: { title: "Tomorrow: free All-India NEET Mock", body: "90 questions, 90 minutes, real NEET marking. See your All-India rank on Sunday.", url: "/all-india", tag: "allindia" },
    live: { title: "All-India NEET Mock is live now", body: "Free for everyone, open all day today. Take it and see where you stand.", url: "/all-india", tag: "allindia" },
    result: { title: "All-India Mock results are out", body: "See your rank and percentile, and challenge your friends to beat it.", url: "/all-india", tag: "allindia" },
  }[kind];
  const r = await push.sendTo(rows, msg);
  console.log(`[push] allindia ${kind}: ${JSON.stringify(r)}`);
}

const JOBS = [
  { name: "allindia_live", at: 8 * 60, run: () => allIndiaJob("live") },
  { name: "allindia_eve", at: 19 * 60 + 30, run: () => allIndiaJob("eve") },
  { name: "allindia_result", at: 18 * 60 + 30, run: () => allIndiaJob("result") },
  { name: "qotd", at: 7 * 60, run: qotdJob },
  { name: "trial", at: 18 * 60, run: trialEndingJob },
  { name: "weekly", at: 17 * 60, run: async () => { await conceptMapJob(); await teaserJob(); await askFridayJob(); } },
  { name: "sprint", at: 19 * 60, run: sprintJob },
  { name: "reveal", at: 19 * 60 + 5, run: teaserRevealJob },
  { name: "streak", at: 20 * 60 + 30, run: streakJob },
];

let busy = false;
async function tick() {
  if (busy || !push.enabled) return;
  busy = true;
  try {
    const m = istMinutes();
    for (const j of JOBS) {
      if (m < j.at || m >= j.at + 120) continue;
      if (!(await push.claimJob(j.name, istDay()))) continue;
      await j.run().catch((e) => console.warn(`[push] ${j.name} failed:`, e.message));
    }
  } catch (e) {
    console.warn("[push] tick failed:", e.message);
  } finally {
    busy = false;
  }
}

function startPushJobs() {
  if (!push.enabled) { console.log("[push] off: VAPID keys not set."); return; }
  push.ensureTables().then(() => console.log("[push] ready")).catch((e) => console.warn("[push] table setup failed:", e.message));
  require("./teaserSeed").seedTeasers().catch((e) => console.warn("[weekly] teaser seed failed:", e.message));
  setInterval(tick, 60 * 1000);
}

module.exports = { startPushJobs, qotdJob, streakJob, trialEndingJob, sprintJob };
