// Raise CRM sync — pushes YNeet (and NEET Series portal) students into the shared
// Raise customer hub (raise-crm on Railway), so every product's customers live in
// one place for follow-ups and cross-selling.
//
// Read-only on YNeet's database: it never writes here and needs no schema change.
// Every 10 minutes it sends only students who changed since the last run (profile,
// subscription, a plan that just ran out, or a new test attempt). The "since"
// cursor is kept on the CRM side, so the first run sends everyone (backfill).
//
// Needs CRM_API_URL and CRM_API_KEY; if either is missing it does nothing.
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const EVERY_MS = 10 * 60 * 1000;
const FIRST_RUN_DELAY_MS = 60 * 1000;
const CHUNK = 300;
const CURSOR = "yneet-users-v2"; // v2: resend everyone once so students without a number are counted too
const TRIAL_PLANS = new Set(["TRIAL_30D", "TRIAL_5D", "PARTNER_TRIAL", "REFERRAL_FREE"]);

function crmConfig() {
  const url = (process.env.CRM_API_URL || "").replace(/\/+$/, "");
  const key = process.env.CRM_API_KEY || "";
  return url && key ? { url, key } : null;
}

async function crm(cfg, path, method = "GET", body) {
  const res = await fetch(cfg.url + path, {
    method,
    headers: { "x-api-key": cfg.key, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`CRM ${method} ${path} → ${res.status} ${data.error || ""}`);
  return data;
}

// lead | trial | paid | expired, from YNeet's subscription row
function crmStatus(sub, now) {
  if (!sub || !sub.plan || sub.plan === "NONE") return "lead";
  if (sub.status === "expired") return "expired";
  if (sub.status === "active") {
    if (sub.endDate && sub.endDate <= now) return "expired";
    return TRIAL_PLANS.has(sub.plan) || sub.plan.startsWith("TRIAL") ? "trial" : "paid";
  }
  return "lead";
}

async function changedUserIds(since, now) {
  const ids = new Set();
  const add = (rows, key = "userId") => rows.forEach((r) => r[key] && ids.add(r[key]));
  add(await prisma.user.findMany({ where: { updatedAt: { gt: since } }, select: { id: true } }), "id");
  add(await prisma.profile.findMany({ where: { updatedAt: { gt: since } }, select: { userId: true } }));
  add(await prisma.subscription.findMany({
    where: { OR: [{ updatedAt: { gt: since } }, { endDate: { gt: since, lte: now } }] },
    select: { userId: true },
  }));
  add(await prisma.attempt.findMany({ where: { startedAt: { gt: since } }, distinct: ["userId"], select: { userId: true } }));
  return [...ids];
}

let running = false;

async function runCrmSync() {
  const cfg = crmConfig();
  if (!cfg || running) return;
  running = true;
  const runStart = new Date(); // becomes the next cursor, so nothing between runs is missed
  try {
    const { value } = await crm(cfg, `/cursor/${CURSOR}`);
    const since = value ? new Date(value) : null;

    const ids = since
      ? await changedUserIds(since, runStart)
      : (await prisma.user.findMany({ select: { id: true } })).map((u) => u.id);

    let sent = 0, noPhone = 0, joined = 0, changed = 0;
    for (let i = 0; i < ids.length; i += CHUNK) {
      const chunk = ids.slice(i, i + CHUNK);
      const users = await prisma.user.findMany({
        where: { id: { in: chunk }, role: { not: "admin" } },
        select: {
          id: true, name: true, email: true, phone: true, place: true, partnerId: true,
          profile: { select: { class: true, phone: true, place: true } },
          subscription: { select: { plan: true, status: true, endDate: true, amount: true } },
        },
      });
      const lastAttempts = await prisma.attempt.groupBy({
        by: ["userId"], where: { userId: { in: chunk } }, _max: { startedAt: true },
      });
      const lastActive = new Map(lastAttempts.map((a) => [a.userId, a._max.startedAt]));

      const records = [];
      for (const u of users) {
        const phone = u.phone || u.profile?.phone || null;
        if (!phone) noPhone++; // still sent: the CRM keeps them by email / account id
        const sub = u.subscription;
        records.push({
          phone,
          name: u.name,
          email: u.email && !/\.(invalid|local)$/.test(u.email) ? u.email : null,
          city: u.place || u.profile?.place || null,
          role: "student",
          product: u.partnerId ? "neet-series" : "yneet",
          status: crmStatus(sub, runStart),
          plan: sub?.plan && sub.plan !== "NONE" ? sub.plan : null,
          amount_inr: sub?.amount ? sub.amount / 100 : null,
          expires_at: sub?.endDate || null,
          last_active_at: lastActive.get(u.id) || null,
          segment: u.profile?.class || null,
          external_id: u.id,
          // Students give their WhatsApp number at sign-up (OTP) and already get
          // YNeet WhatsApp reminders; opt-outs are tracked on the CRM side.
          consent_whatsapp: !!phone,
        });
      }
      if (records.length) {
        const r = await crm(cfg, "/sync", "POST", { records });
        sent += r.upserted || 0;
        joined += r.joined || 0;
        changed += r.status_changed || 0;
      }
    }

    await crm(cfg, `/cursor/${CURSOR}`, "PUT", { value: runStart.toISOString() });
    if (ids.length) {
      console.log(`CRM sync: ${ids.length} changed, ${sent} sent (${joined} new, ${changed} status changes), ${noPhone} of them without a WhatsApp number.`);
    }
  } catch (e) {
    console.warn("CRM sync failed (will retry next run):", e.message);
  } finally {
    running = false;
  }
}

function startCrmSync() {
  if (!crmConfig()) {
    console.log("CRM sync off — set CRM_API_URL and CRM_API_KEY to turn it on.");
    return;
  }
  setTimeout(() => {
    runCrmSync();
    setInterval(runCrmSync, EVERY_MS);
  }, FIRST_RUN_DELAY_MS);
  console.log("CRM sync on — first run in 1 min, then every 10 min.");
}

module.exports = { startCrmSync, runCrmSync, crmStatus };
