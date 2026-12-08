// Free-trial reminders (Dec 2026, when the trial went from 30 to 7 days):
//   2 days before the end → email to the student, plus a progress email to the parent
//   1 day before the end  → email to the student ("ends tomorrow")
// "Days before" counts India calendar days, so a trial ending on Saturday gets its
// reminders on Thursday and Friday whatever the hour it started.
// WhatsApp reminders for the same two days are sent by WA-bot (yneetJourney.js);
// push notifications by pushJobs.js. Each email goes out once per student and
// stage (trial.reminders table, created on first use — no Prisma schema change).
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { sendTrialReminder, sendParentTrialEnding } = require("./mailer");

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_MS = 5.5 * 60 * 60 * 1000;
const TRIAL_PLAN = "TRIAL_30D"; // key kept from the 30-day era; now a 7-day trial
const JUNIOR = ["6th", "7th", "8th"];

const istDate = (d) => new Date(new Date(d).getTime() + IST_MS).toISOString().slice(0, 10);
/** Whole India calendar days from now until the trial's end date (0 = ends today). */
const daysLeft = (endDate, now = Date.now()) =>
  Math.round((Date.parse(istDate(endDate)) - Date.parse(istDate(now))) / DAY_MS);

let ready = null;
function ensureTables() {
  if (!ready) {
    ready = (async () => {
      await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS trial`);
      await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS trial.reminders (
        user_id  TEXT NOT NULL,
        end_date DATE NOT NULL,
        stage    TEXT NOT NULL,
        sent_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, end_date, stage)
      )`);
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

// true the first time (user, trial end, stage) is claimed, false after that.
async function claim(userId, endDate, stage) {
  const n = await prisma.$executeRaw`INSERT INTO trial.reminders (user_id, end_date, stage)
    VALUES (${userId}, ${istDate(endDate)}::date, ${stage}) ON CONFLICT DO NOTHING`;
  return n > 0;
}

/** Active free trials ending 1 or 2 India days from now, with the days left. */
async function endingTrials(now = Date.now()) {
  const subs = await prisma.subscription.findMany({
    where: {
      plan: TRIAL_PLAN, status: "active",
      endDate: { gt: new Date(now), lte: new Date(now + 3 * DAY_MS) },
      user: { partnerId: null }, // portal students: their partner's brand, not YNeet
    },
    select: { userId: true, startDate: true, endDate: true, user: { select: { name: true, email: true, profile: { select: { parentEmail: true, class: true } } } } },
  });
  return subs.map((s) => ({ ...s, left: daysLeft(s.endDate, now) })).filter((s) => s.left === 1 || s.left === 2);
}

async function trialStats(userId, since) {
  const [practice, attempts] = await Promise.all([
    prisma.practiceStat.findMany({ where: { userId, solvedAt: { gte: since } }, select: { solvedAt: true } }),
    prisma.attempt.findMany({ where: { userId, status: "submitted", submittedAt: { gte: since } }, select: { submittedAt: true, score: true, totalMarks: true, _count: { select: { responses: true } } }, orderBy: { submittedAt: "asc" } }),
  ]);
  const days = new Set([...practice.map((p) => istDate(p.solvedAt)), ...attempts.map((a) => istDate(a.submittedAt))]);
  const full = attempts.filter((a) => (a.totalMarks || 720) >= 600);
  return {
    activeDays: days.size, tests: attempts.length,
    solved: practice.length + attempts.reduce((n, a) => n + a._count.responses, 0),
    firstMock: full.length ? full[0].score : null,
    latestMock: full.length > 1 ? full[full.length - 1].score : null,
  };
}

async function sendTrialReminders(now = Date.now()) {
  await ensureTables();
  const list = await endingTrials(now);
  let sent = 0;
  for (const s of list) {
    const stage = `d${s.left}`;
    const junior = JUNIOR.includes(s.user?.profile?.class);
    if (junior) continue; // Class 6–8 is free; nothing to remind about
    try {
      const stats = await trialStats(s.userId, s.startDate || new Date(now - 7 * DAY_MS));
      if (s.user?.email && await claim(s.userId, s.endDate, stage)) {
        await sendTrialReminder(s.user, { daysLeft: s.left, endDate: s.endDate, ...stats });
        sent++;
      }
      const parent = s.user?.profile?.parentEmail;
      if (parent && s.left === 2 && await claim(s.userId, s.endDate, "parent")) {
        await sendParentTrialEnding(parent, { name: s.user.name, daysLeft: s.left, ...stats });
        sent++;
      }
    } catch (err) {
      console.warn(`Trial reminder failed for ${s.userId}:`, err.message);
    }
  }
  if (sent) console.log(`Trial reminders: ${sent} emails sent.`);
}

module.exports = { sendTrialReminders, endingTrials, daysLeft };
