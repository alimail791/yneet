// White-label partner portals — shared helpers.
//
// A partner (NEET YouTuber, Instagram page, coaching teacher) gets a branded
// copy of YNeet on <slug>.PORTAL_BASE_DOMAIN or on their own domain. Students
// pay the partner's monthly price; YNeet keeps `platformFee` rupees per login
// per month; the rest (minus estimated gateway charges) is the partner's share.
//
// Money is stored in PAISE everywhere in the partner tables.
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { payLog, payError } = require("./paylog");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const env = (k, d) => (process.env[k] === undefined || process.env[k] === "" ? d : process.env[k]);
const cfg = {
  baseDomain: () => String(env("PORTAL_BASE_DOMAIN", "")).toLowerCase().replace(/^\.+|\.+$/g, ""),
  consoleHost: () => String(env("PORTAL_CONSOLE_HOST", cfg.baseDomain() ? `partners.${cfg.baseDomain()}` : "")).toLowerCase(),
  platformName: () => env("PORTAL_PLATFORM_NAME", "NEET Partner Portal"),
  cnameTarget: () => String(env("PORTAL_CNAME_TARGET", cfg.baseDomain() ? `portals.${cfg.baseDomain()}` : "")).toLowerCase(),
  minPrice: () => parseInt(env("PARTNER_MIN_PRICE", "600"), 10),
  defaultTrialDays: () => parseInt(env("PARTNER_DEFAULT_TRIAL_DAYS", "3"), 10),
  platformFee: () => parseInt(env("PARTNER_PLATFORM_FEE", "400"), 10),
  holdDays: () => parseInt(env("PARTNER_HOLD_DAYS", "7"), 10),
  gatewayPct: () => parseFloat(env("PARTNER_GATEWAY_FEE_PCT", "2.36")), // Razorpay 2% + 18% GST
  // Who operates the platform and takes the payments (shown on legal pages).
  legal: () => ({
    platform: cfg.platformName(),
    name: env("PORTAL_LEGAL_NAME", cfg.platformName()),
    address: env("PORTAL_LEGAL_ADDRESS", ""),
    email: env("PORTAL_SUPPORT_EMAIL", ""),
    phone: env("PORTAL_SUPPORT_PHONE", ""),
    city: env("PORTAL_JURISDICTION_CITY", ""),
    updated: env("PORTAL_LEGAL_UPDATED", "2026-12-07"),
  }),
  allowSlugHeader: () => env("NODE_ENV", "development") !== "production" || env("PORTAL_ALLOW_SLUG_HEADER", "") === "1",
};

// Sub-domains of the portal domain that can never be a partner slug.
const RESERVED = new Set(["www", "partners", "portals", "api", "app", "admin", "mail", "static", "assets", "cdn", "help", "support", "yneet", "raise", "raiseacademy"]);

let razorpay;
const rzp = () => {
  if (!razorpay) razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  return razorpay;
};

const clean = (v, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const phone10 = (v) => {
  let d = String(v || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : "";
};
const hexColor = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || "").trim()) ? String(v).trim().toLowerCase() : null);

function slugify(s) {
  return String(s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 24);
}
async function uniqueSlug(wanted) {
  let base = slugify(wanted) || "portal";
  if (base.length < 3) base = `${base}neet`;
  if (RESERVED.has(base)) base = `${base}neet`;
  for (let i = 0; i < 50; i++) {
    const s = i === 0 ? base : `${base}${i + 1}`;
    if (!(await prisma.partner.findUnique({ where: { slug: s } }))) return s;
  }
  return `${base}${crypto.randomBytes(3).toString("hex")}`;
}

function normaliseDomain(v) {
  let s = clean(v, 200).toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
  if (!s) return null;
  if (!/^(?=.{4,200}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(s)) return undefined; // invalid
  const base = cfg.baseDomain();
  if (base && (s === base || s.endsWith(`.${base}`))) return undefined; // our own domain
  if (/(^|\.)yneet\.in$|(^|\.)raiseacademy\.in$/.test(s)) return undefined;
  return s;
}

function portalUrl(p) {
  if (p.customDomain && p.domainVerifiedAt) return `https://${p.customDomain}`;
  const base = cfg.baseDomain();
  return base ? `https://${p.slug}.${base}` : `/?partner=${p.slug}`;
}

// ───────── Host → partner (cached a minute; portal pages hit this a lot) ─────────
const cache = new Map(); // key → { at, partner|null }
const TTL = 60 * 1000;
function forget(partner) {
  for (const [k, v] of cache) if (!v.partner || v.partner.id === partner?.id) cache.delete(k);
}
async function cached(key, load) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.partner;
  const partner = await load();
  cache.set(key, { at: Date.now(), partner });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return partner;
}

// What a request's host means: { kind: "partner", partner } | { kind: "console" } | null (a normal YNeet host).
async function resolveHost(host, slugHint) {
  host = String(host || "").toLowerCase().split(":")[0];
  if (slugHint && cfg.allowSlugHeader()) {
    const s = slugify(slugHint);
    if (s === "partners") return { kind: "console" };
    const partner = await cached(`slug:${s}`, () => prisma.partner.findUnique({ where: { slug: s } }));
    return partner ? { kind: "partner", partner } : { kind: "missing" };
  }
  if (!host) return null;
  const base = cfg.baseDomain();
  if (host === cfg.consoleHost() && host) return { kind: "console" };
  if (base && host.endsWith(`.${base}`)) {
    const sub = host.slice(0, -(base.length + 1));
    if (!sub || sub.includes(".") || RESERVED.has(sub)) return null;
    const partner = await cached(`slug:${sub}`, () => prisma.partner.findUnique({ where: { slug: sub } }));
    return partner ? { kind: "partner", partner } : { kind: "missing" };
  }
  const partner = await cached(`dom:${host}`, () => prisma.partner.findUnique({ where: { customDomain: host } }));
  return partner ? { kind: "partner", partner } : null;
}

const reqHost = (req) => req.get("x-portal-host") || req.hostname;
async function partnerForRequest(req) {
  const r = await resolveHost(reqHost(req), req.get("x-portal-slug"));
  return r?.kind === "partner" ? r.partner : null;
}

// Express middleware for /api/v1/portal: the partner whose portal this is.
async function requirePortalPartner(req, res, next) {
  try {
    const partner = await partnerForRequest(req);
    if (!partner || partner.status !== "approved") return res.status(404).json({ success: false, message: "This portal is not available." });
    req.partner = partner;
    next();
  } catch (e) { next(e); }
}

// What students see about the portal. Never anything about YNeet.
function brandView(p) {
  return {
    slug: p.slug,
    name: p.brandName,
    logoUrl: p.logoUrl || null,
    primaryColor: p.primaryColor || "#2563eb",
    supportWhatsapp: p.supportWhatsapp || null,
    supportEmail: p.supportEmail || null,
    about: p.about || null,
    refundPolicy: p.refundPolicy || null,
    footerText: p.footerText || null,
    price: p.studentPrice,
    trialDays: p.trialDays,
    // Students can pay on the portal unless the partner collects money themselves.
    checkout: p.payoutMode !== "credits",
    plans: [1, 3, 6, 12].map((months) => ({ months, price: p.studentPrice * months })),
    legal: cfg.legal(),
  };
}

// ───────── Money ─────────
// Split of `units` login-months at the partner's price, in paise.
function studentSplit(partner, months) {
  const amount = partner.studentPrice * months * 100;
  const platformFee = partner.platformFee * months * 100;
  const gatewayFee = Math.round((amount * cfg.gatewayPct()) / 100);
  const partnerShare = Math.max(0, amount - platformFee - gatewayFee);
  return { amount, platformFee, gatewayFee, partnerShare };
}
function creditSplit(partner, logins) {
  const amount = partner.platformFee * logins * 100;
  return { amount, platformFee: amount, gatewayFee: 0, partnerShare: 0 };
}

async function balances(partnerId) {
  const [owed, credits, paidOut, pendingPayouts] = await Promise.all([
    prisma.partnerLedger.aggregate({ where: { partnerId, owed: true, payoutId: null }, _sum: { amount: true } }),
    prisma.partnerLedger.aggregate({ where: { partnerId }, _sum: { logins: true } }),
    prisma.partnerPayout.aggregate({ where: { partnerId, status: "paid" }, _sum: { amount: true } }),
    prisma.partnerPayout.aggregate({ where: { partnerId, status: "pending" }, _sum: { amount: true } }),
  ]);
  return {
    unsettled: owed._sum.amount || 0, // paise, not yet in a payout
    pendingPayout: pendingPayouts._sum.amount || 0,
    paidOut: paidOut._sum.amount || 0,
    credits: credits._sum.logins || 0,
  };
}

const DAY = 24 * 60 * 60 * 1000;
const isActive = (sub) => !!(sub?.status === "active" && sub?.endDate && new Date(sub.endDate) > new Date());

// Portal logins run in rolling 30-day months from today, or from the end of
// the current plan when renewing early (never loses days).
async function extendLogin(tx, userId, months) {
  const sub = await tx.subscription.findUnique({ where: { userId } });
  const now = new Date();
  const from = isActive(sub) ? new Date(sub.endDate) : now;
  const endDate = new Date(from.getTime() + months * 30 * DAY);
  const data = { plan: "PARTNER", status: "active", startDate: isActive(sub) && sub.startDate ? sub.startDate : now, endDate, expiryReminderSent: false };
  return sub
    ? tx.subscription.update({ where: { userId }, data })
    : tx.subscription.create({ data: { userId, ...data } });
}

// Marks a Razorpay order paid and applies it — once. Safe to call from the
// browser callback and the webhook for the same order.
async function applyPaidOrder(orderId, paymentId, via = "verify") {
  const r = await applyPaidOrderTx(orderId, paymentId);
  const pay = r.payment;
  if (!r.ok) payError("order_not_found", { via, product: "partner", order: orderId, payment: paymentId });
  else if (r.already) payLog("already_paid", { via, product: "partner", order: orderId, payment: paymentId });
  else payLog("PAID", {
    via,
    product: pay.kind === "credits" ? "partner_credits" : "partner_portal",
    partner: pay.partnerId,
    user: pay.userId,
    [pay.kind === "credits" ? "logins" : "months"]: pay.months,
    amount: `${(pay.amount / 100).toFixed(2)}INR`,
    payout: pay.payoutMode,
    order: orderId,
    payment: paymentId,
  });
  return r;
}

async function applyPaidOrderTx(orderId, paymentId) {
  return prisma.$transaction(async (tx) => {
    const pay = await tx.partnerPayment.findUnique({ where: { razorpayOrderId: orderId } });
    if (!pay) return { ok: false, status: 404, message: "Order not found" };
    if (pay.status !== "created") return { ok: true, payment: pay, already: true };
    const claimed = await tx.partnerPayment.updateMany({
      where: { id: pay.id, status: "created" },
      data: { status: "paid", razorpayPaymentId: paymentId, paidAt: new Date() },
    });
    if (!claimed.count) return { ok: true, payment: pay, already: true };

    if (pay.kind === "credits") {
      await tx.partnerLedger.create({ data: { partnerId: pay.partnerId, paymentId: pay.id, type: "credit_purchase", amount: pay.amount, logins: pay.months, note: `${pay.months} login-months bought` } });
    } else {
      await extendLogin(tx, pay.userId, pay.months);
      const weekly = pay.payoutMode === "weekly";
      await tx.partnerLedger.createMany({ data: [
        { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "collection", amount: pay.amount, note: `${pay.months} month(s) paid by student` },
        { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "platform_fee", amount: pay.platformFee },
        { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "gateway_fee", amount: pay.gatewayFee },
        { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "partner_share", amount: pay.partnerShare, owed: weekly, note: weekly ? "Paid in the weekly payout" : "Sent automatically to your bank account" },
      ] });
    }
    return { ok: true, payment: await tx.partnerPayment.findUnique({ where: { id: pay.id } }) };
  });
}

function verifySignature(orderId, paymentId, signature) {
  if (!orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "").update(`${orderId}|${paymentId}`).digest("hex");
  try { return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(signature))); } catch { return false; }
}

// Uses `months` prepaid login-months to switch a student's login on.
async function useCredits(partnerId, userId, months) {
  return prisma.$transaction(async (tx) => {
    const sum = await tx.partnerLedger.aggregate({ where: { partnerId }, _sum: { logins: true } });
    const have = sum._sum.logins || 0;
    if (have < months) return { ok: false, message: `Not enough credits: you have ${have}, this needs ${months}. Buy more credits first.` };
    await tx.partnerLedger.create({ data: { partnerId, userId, type: "credit_use", logins: -months, note: `${months} month(s) activated` } });
    const sub = await extendLogin(tx, userId, months);
    return { ok: true, subscription: sub, creditsLeft: have - months };
  });
}

// Weeks run Monday 00:00 → Sunday 23:59 IST (same as creator payouts).
const { lastWeekEnd } = require("./creatorPayouts");
async function generatePartnerPayouts(until = lastWeekEnd()) {
  const groups = await prisma.partnerLedger.groupBy({
    by: ["partnerId"], where: { owed: true, payoutId: null, createdAt: { lt: until } }, _sum: { amount: true },
  });
  const created = [];
  for (const g of groups) {
    if ((g._sum.amount || 0) <= 0) continue; // nothing owed yet (e.g. a refund outweighs it) — carries over
    const p = await prisma.$transaction(async (tx) => {
      const rows = await tx.partnerLedger.findMany({ where: { partnerId: g.partnerId, owed: true, payoutId: null, createdAt: { lt: until } }, select: { id: true, amount: true, createdAt: true } });
      const amount = rows.reduce((s, r) => s + r.amount, 0);
      if (!rows.length || amount <= 0) return null;
      const payout = await tx.partnerPayout.create({ data: { partnerId: g.partnerId, periodStart: new Date(Math.min(...rows.map((r) => +r.createdAt))), periodEnd: until, amount } });
      await tx.partnerLedger.updateMany({ where: { id: { in: rows.map((r) => r.id) } }, data: { payoutId: payout.id } });
      return payout;
    });
    if (p) created.push(p);
  }
  return created;
}

// Logins used on more than 3 devices in the last 7 days.
async function sharingFlags(partnerId) {
  const since = new Date(Date.now() - 7 * DAY);
  const rows = await prisma.partnerDevice.groupBy({
    by: ["userId"], where: { lastSeen: { gte: since }, ...(partnerId ? { user: { partnerId } } : { user: { partnerId: { not: null } } }) },
    _count: { _all: true }, having: { userId: { _count: { gt: 3 } } },
  });
  if (!rows.length) return [];
  const users = await prisma.user.findMany({ where: { id: { in: rows.map((r) => r.userId) } }, select: { id: true, name: true, phone: true, partnerId: true, blockedAt: true } });
  const byId = new Map(users.map((u) => [u.id, u]));
  return rows.map((r) => ({ ...byId.get(r.userId), devices: r._count._all })).filter((r) => r.id);
}

// Students of one partner who signed in from the same device as another of
// that partner's students — usually one person making a second account for
// another free trial. Grouped by device; newest account first in each group.
async function duplicateAccounts(partnerId) {
  const shared = await prisma.partnerDevice.groupBy({
    by: ["deviceId"], where: { deviceId: { not: { startsWith: "ua:" } }, ...(partnerId ? { user: { partnerId } } : { user: { partnerId: { not: null } } }) },
    _count: { _all: true }, having: { deviceId: { _count: { gt: 1 } } },
  });
  if (!shared.length) return [];
  const rows = await prisma.partnerDevice.findMany({
    where: { deviceId: { in: shared.map((s) => s.deviceId).slice(0, 200) }, user: partnerId ? { partnerId } : { partnerId: { not: null } } },
    select: { deviceId: true, user: { select: { id: true, name: true, phone: true, partnerId: true, createdAt: true, blockedAt: true, subscription: { select: { plan: true } } } } },
  });
  // Merge devices that share an account into one group (A+B on one phone, B+C on another → A, B, C).
  const parent = new Map();
  const find = (x) => { while (parent.get(x) !== x) x = parent.get(x); return x; };
  const users = new Map();
  const byDevice = new Map();
  for (const r of rows) {
    users.set(r.user.id, r.user);
    if (!parent.has(r.user.id)) parent.set(r.user.id, r.user.id);
    if (!byDevice.has(r.deviceId)) byDevice.set(r.deviceId, []);
    byDevice.get(r.deviceId).push(r.user.id);
  }
  for (const ids of byDevice.values()) {
    // Different partners never share a group.
    for (const id of ids.slice(1)) if (users.get(id).partnerId === users.get(ids[0]).partnerId) parent.set(find(id), find(ids[0]));
  }
  const groups = new Map();
  for (const id of users.keys()) {
    const root = find(id);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(users.get(id));
  }
  return [...groups.values()].filter((g) => g.length > 1).map((g) => g
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((u) => ({ id: u.id, name: u.name, phone: u.phone, partnerId: u.partnerId, joinedAt: u.createdAt, blocked: !!u.blockedAt, plan: u.subscription?.plan || "NONE" })));
}

// True when this device was already used by another of the partner's students
// who got a free trial or a plan — the new account gets no second free trial.
async function deviceHadTrial(partnerId, deviceId, exceptUserId) {
  if (!deviceId) return false;
  const hit = await prisma.partnerDevice.findFirst({
    where: { deviceId, user: { partnerId, ...(exceptUserId ? { id: { not: exceptUserId } } : {}), subscription: { is: { plan: { not: "NONE" } } } } },
    select: { id: true },
  });
  return !!hit;
}

module.exports = {
  prisma, cfg, RESERVED, rzp, clean, phone10, hexColor, slugify, uniqueSlug, normaliseDomain, portalUrl,
  resolveHost, partnerForRequest, requirePortalPartner, forget, brandView,
  studentSplit, creditSplit, balances, extendLogin, applyPaidOrder, verifySignature, useCredits,
  generatePartnerPayouts, sharingFlags, duplicateAccounts, deviceHadTrial, isActive, DAY,
};
