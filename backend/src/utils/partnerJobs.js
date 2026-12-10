// Scheduled work for white-label partners (India time):
//   Mon 06:00  bundle last week's owed partner shares into pending payouts
//   Mon 09:30  weekly report to the owner (payouts to send, top partners, lapsed logins)
//   21:00      daily report to the owner (new logins, platform-fee revenue, signups)
// A 5-minute ticker checks the clock; push.job_runs (see utils/push.js) makes each
// job run once a day even across redeploys, and only inside a 2-hour window.
const P = require("./partners");
const { prisma } = P;
const { ownerAlert } = require("./ownerAlert");

const IST_MS = 5.5 * 60 * 60 * 1000;
const istNow = () => new Date(Date.now() + IST_MS);
const istDay = () => istNow().toISOString().slice(0, 10);
const istMinutes = () => { const d = istNow(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const startOfIst = (daysAgo = 0) => new Date(Date.parse(`${istDay()}T00:00:00Z`) - IST_MS - daysAgo * P.DAY);
const inr = (paise) => `₹${Math.round((paise || 0) / 100).toLocaleString("en-IN")}`;

async function claim(job) {
  return require("./push").claimJob(job, istDay());
}

async function payoutsJob() {
  const created = await P.generatePartnerPayouts();
  if (created.length) console.log(`Partner payouts: ${created.length} created for last week.`);
}

async function dailyReport() {
  const since = startOfIst(0);
  const [fees, payments, signups, active] = await Promise.all([
    prisma.partnerLedger.aggregate({ where: { type: { in: ["platform_fee", "credit_purchase"] }, createdAt: { gte: since } }, _sum: { amount: true } }),
    prisma.partnerPayment.groupBy({ by: ["partnerId"], where: { status: "paid", paidAt: { gte: since } }, _count: { _all: true }, _sum: { months: true } }),
    prisma.user.count({ where: { partnerId: { not: null }, createdAt: { gte: since } } }),
    prisma.subscription.count({ where: { plan: "PARTNER", status: "active", endDate: { gt: new Date() } } }),
  ]);
  const newPartners = await prisma.partner.count({ where: { createdAt: { gte: since } } });
  const names = payments.length ? await prisma.partner.findMany({ where: { id: { in: payments.map((p) => p.partnerId) } }, select: { id: true, brandName: true } }) : [];
  const n = new Map(names.map((x) => [x.id, x.brandName]));
  const lines = [
    `Platform fee today: ${inr(fees._sum.amount)}`,
    `Payments today: ${payments.reduce((s, p) => s + p._count._all, 0)}`,
    ...payments.slice(0, 8).map((p) => `• ${n.get(p.partnerId) || "?"}: ${p._count._all} payment(s)`),
    `New portal students: ${signups}`,
    `Active partner logins: ${active}`,
    ...(newPartners ? [`New partner signups: ${newPartners} (approve in Admin → Partners)`] : []),
  ];
  await ownerAlert("Partner portals — today", lines.join("\n"));
}

async function weeklyReport() {
  const weekAgo = startOfIst(7);
  const [pending, top, lapsed, flags, dups] = await Promise.all([
    prisma.partnerPayout.findMany({ where: { status: "pending" }, include: { partner: { select: { brandName: true, upiId: true } } } }),
    prisma.partnerLedger.groupBy({ by: ["partnerId"], where: { type: "platform_fee", createdAt: { gte: weekAgo } }, _sum: { amount: true }, orderBy: { _sum: { amount: "desc" } }, take: 5 }),
    prisma.subscription.count({ where: { plan: "PARTNER", endDate: { gte: weekAgo, lt: new Date() } } }),
    P.sharingFlags(null),
    P.duplicateAccounts(null).catch(() => []),
  ]);
  const names = top.length ? await prisma.partner.findMany({ where: { id: { in: top.map((t) => t.partnerId) } }, select: { id: true, brandName: true } }) : [];
  const n = new Map(names.map((x) => [x.id, x.brandName]));
  const lines = [
    `Payouts to send: ${pending.length} · ${inr(pending.reduce((s, p) => s + p.amount, 0))}`,
    ...pending.slice(0, 15).map((p) => `• ${p.partner.brandName}: ${inr(p.amount)} → ${p.partner.upiId || "no UPI on file"}`),
    "Top partners this week (platform fee):",
    ...top.map((t, i) => `${i + 1}. ${n.get(t.partnerId) || "?"}: ${inr(t._sum.amount)}`),
    `Logins that lapsed this week: ${lapsed}`,
    `Logins flagged for sharing: ${flags.length}`,
    `Possible duplicate accounts (same device): ${dups.length}`,
  ];
  await ownerAlert("Partner portals — weekly", lines.join("\n"));
}

async function tick() {
  const min = istMinutes();
  const monday = istNow().getUTCDay() === 1;
  const jobs = [
    monday && min >= 360 && min < 480 && ["partner-payouts", payoutsJob],
    monday && min >= 570 && min < 690 && ["partner-weekly", weeklyReport],
    min >= 1260 && min < 1380 && ["partner-daily", dailyReport],
  ].filter(Boolean);
  for (const [name, fn] of jobs) {
    try { if (await claim(name)) await fn(); } catch (e) { console.warn(`${name} failed:`, e.message); }
  }
}

function startPartnerJobs() {
  setTimeout(() => { tick(); setInterval(tick, 5 * 60 * 1000); }, 60 * 1000);
}

module.exports = { startPartnerJobs, dailyReport, weeklyReport };
