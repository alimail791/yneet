const crypto = require("crypto");
const Razorpay = require("razorpay");
const { payLog, payError } = require("../utils/paylog");
const axios = require("axios");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Plan catalogue — the single source of truth for pricing on both frontend and backend.
// Amounts are in paise (Razorpay's unit). Keep these in sync with the pricing page copy.
const PLANS = {
  MONTHLY: { label: "Monthly Full Access" }, // amount varies by class tier and months bought — see utils/pricing.js; always ends at month-end
  SPRINT: { label: "NEET 2027 Sprint" }, // one price till just after NEET 2027, Class 12 and droppers only — see sprintFor in utils/pricing.js
};

// Free trial: 7 days of full access, no payment, once per student (30 days until
// Dec 2026 — trials started before then keep their stored end date). Replaces the
// old paid ₹99 5-day trial (TRIAL_5D rows from before stay valid till they end).
// The plan key stays "TRIAL_30D" because the DB rows, WA-bot and reports use it.
const TRIAL_DAYS = 7;
const TRIAL_PLAN = "TRIAL_30D";
// A student can buy 1..MAX_MONTHS months of the MONTHLY plan in one payment.
const { MAX_MONTHS, tierFor, priceRupees, priceTable, sprintFor, introFor, INTRO_DAYS } = require("../utils/pricing");
const monthsOf = (v) => Math.min(MAX_MONTHS, Math.max(1, parseInt(v, 10) || 1));

// Eligible for the free trial = never had any plan activated (no paid, trial,
// referral or institute period). An abandoned checkout doesn't count.
const trialEligible = (sub) => !sub || (!sub.startDate && !sub.razorpayPaymentId);
const trialWindow = (from = new Date()) => {
  const end = new Date(from);
  end.setDate(end.getDate() + TRIAL_DAYS);
  return { startDate: new Date(from), endDate: end };
};

// MONTHLY plan price depends on the student's class tier and how many months
// they buy (6 and 12 months are discounted) — see utils/pricing.js. Paise here.
const getAmountPaise = (classLevel, months) => priceRupees(tierFor(classLevel), months) * 100;

// "Enrolled on Aug 20 → active till 23:59:59 on Aug 31" — i.e. always the last
// instant of the calendar month the subscription started in, never a rolling 30 days.
const endOfMonth = (from) => {
  const d = new Date(from);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
};

// N months of the MONTHLY plan: the current calendar month plus N-1 more, each
// to its last day. When the student still has an active plan, the new months
// start the day after it ends, so renewing early never loses days.
const isActiveSub = (sub) => !!(sub?.status === "active" && sub?.endDate && new Date(sub.endDate) > new Date());
const monthlyEndDate = (months, sub, now = new Date()) => {
  const from = isActiveSub(sub) ? new Date(new Date(sub.endDate).getTime() + 1) : now;
  return endOfMonth(new Date(from.getFullYear(), from.getMonth() + (months - 1), 1));
};

// Refer & Earn: a paying friend counts as a referral (if they hadn't already
// counted by verifying) — see utils/referralReward.js.
const { grantReferralReward } = require("../utils/referralReward");

// GET /api/v1/subscription/plans — public plan list for the pricing page.
// Route uses optionalAuth, so req.user (and their class) is available whenever a
// valid session token is present, letting the MONTHLY price reflect their class tier.
exports.getPlans = async (req, res) => {
  const tier = tierFor(req.user?.profile?.class);
  const sprint = sprintFor(req.user?.profile?.class);
  // ₹99 first month for anyone who has never paid (visitors not signed in see it too).
  const intro = tier.free ? null : introFor(req.user?.profile?.class, req.user?.subscription);
  const prices = priceTable(tier);
  if (intro && prices[0]) Object.assign(prices[0], { price: intro.price, saving: tier.monthly - intro.price, intro: true });
  res.json({
    success: true,
    tier: { key: tier.key, label: tier.label, free: !!tier.free },
    plans: tier.free ? [] : [
      {
        key: "MONTHLY", label: PLANS.MONTHLY.label, amountRupees: tier.monthly,
        duration: "Till end of current calendar month", maxMonths: MAX_MONTHS,
        prices, // [{ months, price, saving, intro? }] for 1..12
        ...(intro ? { intro: { price: intro.price, days: intro.days } } : {}),
      },
      ...(sprint ? [{ key: "SPRINT", label: sprint.label, amountRupees: sprint.price, validTill: sprint.endDate.toISOString(), bestValue: true }] : []),
    ],
    trial: { days: TRIAL_DAYS, eligible: !tier.free && (req.user ? trialEligible(req.user.subscription) : true) },
  });
};

// GET /api/v1/subscription/me — current student's subscription status
exports.getMySubscription = async (req, res) => {
  const sub = req.user.subscription;
  const isActive = !!(sub?.status === "active" && sub?.endDate && new Date(sub.endDate) > new Date());
  res.json({ success: true, subscription: sub, isActive });
};

// POST /api/v1/subscription/start-trial — activates the free 7-day trial (once per student).
exports.startTrial = async (req, res) => {
  try {
    // Class 6–8 is already free; keep the trial for when they move to Class 9.
    if (tierFor(req.user.profile?.class).free) return res.status(400).json({ success: false, message: "YNeet is already free for Class 6–8." });
    const sub = await prisma.subscription.findUnique({ where: { userId: req.user.id } });
    if (!trialEligible(sub)) return res.status(400).json({ success: false, message: "Your free trial has already been used." });
    const subscription = await prisma.subscription.upsert({
      where: { userId: req.user.id },
      update: { plan: TRIAL_PLAN, status: "active", amount: 0, expiryReminderSent: false, ...trialWindow() },
      create: { userId: req.user.id, plan: TRIAL_PLAN, status: "active", amount: 0, ...trialWindow() },
    });
    res.json({ success: true, subscription });
  } catch (err) {
    console.error("startTrial error:", err);
    res.status(500).json({ success: false, message: "Could not start the free trial" });
  }
};

// POST /api/v1/subscription/checkout  { plan: "MONTHLY", months: 1..12 }
// Creates a Razorpay order for the chosen plan.
exports.createCheckout = async (req, res) => {
  try {
    const { plan } = req.body;
    if (!PLANS[plan]) return res.status(400).json({ success: false, message: "Invalid plan" });

    // Price = the student's class tier for that many months (6 and 12 are discounted).
    // Class 6–8 is free, so there is nothing to buy.
    const months = monthsOf(req.body.months);
    if (tierFor(req.user.profile?.class).free) {
      return res.status(400).json({ success: false, message: "YNeet is free for Class 6–8 — no payment needed." });
    }
    if (plan === "SPRINT" && !sprintFor(req.user.profile?.class)) {
      return res.status(400).json({ success: false, message: "The NEET 2027 Sprint is for Class 12 and droppers." });
    }
    res.json({ success: true, ...(await createOrderFor(req.user, plan, months)) });
  } catch (err) {
    payError("order_failed", { via: "student", user: req.user?.id, reason: err?.error?.description || err.message });
    console.error("createCheckout error:", err);
    res.status(500).json({ success: false, message: "Could not start checkout" });
  }
};

// Checks a Razorpay payment for `userId` and activates the plan bought in that
// order. Used by the student's own checkout and by the parent payment link
// (routes/parentPay.js). Returns { ok, status, message, subscription }.
async function activatePaidOrder(userId, { razorpay_order_id, razorpay_payment_id, razorpay_signature } = {}, via = "student") {
  const ids = { via, user: userId, order: razorpay_order_id, payment: razorpay_payment_id };
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    payError("verify_missing_details", ids);
    return { ok: false, status: 400, message: "Missing payment verification fields" };
  }

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    payError("verify_bad_signature", ids);
    return { ok: false, status: 400, message: "Payment signature verification failed" };
  }

  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (existing && existing.razorpayPaymentId === razorpay_payment_id) {
    // Already switched on by Razorpay's webhook — don't add the months twice.
    payLog("already_paid", ids);
    return { ok: true, subscription: existing, already: true };
  }
  if (!existing || existing.razorpayOrderId !== razorpay_order_id) {
    payError("verify_order_mismatch", { ...ids, saved_order: existing?.razorpayOrderId });
    return { ok: false, status: 400, message: "Order mismatch" };
  }

  // Months and amount come from the Razorpay order itself (set at checkout).
  const order = await razorpay.orders.fetch(razorpay_order_id);
  if (String(order.notes?.userId) !== String(userId)) {
    payError("verify_order_other_user", { ...ids, order_user: order.notes?.userId });
    return { ok: false, status: 400, message: "Order mismatch" };
  }
  return applyPaidSubscription(userId, order, razorpay_payment_id, razorpay_signature, via);
}

// Switches the plan bought in `order` on for `userId` — exactly once per
// payment id, so the browser check (activatePaidOrder) and Razorpay's webhook
// (activateFromWebhook) can both run for the same payment without adding the
// months twice. Returns { ok, subscription, already? }.
async function applyPaidSubscription(userId, order, paymentId, signature, via) {
  const ids = { via, user: userId, order: order.id, payment: paymentId };
  const existing = await prisma.subscription.findUnique({ where: { userId } });
  if (!existing) {
    payError("no_subscription_row", ids);
    return { ok: false, status: 404, message: "Subscription not found" };
  }
  if (existing.razorpayPaymentId === paymentId) {
    payLog("already_paid", ids);
    return { ok: true, subscription: existing, already: true };
  }
  const months = monthsOf(order.notes?.months);
  const isSprint = order.notes?.plan === "SPRINT";
  const extending = isActiveSub(existing);
  const startDate = extending ? existing.startDate || new Date() : new Date();
  // Sprint: till its fixed end date (or the current plan's end, if that is later)
  const sprintEnd = new Date(order.notes?.sprintEnd || Date.now());
  // ₹99 first month: 30 days from today (or from the end of a plan still running)
  const introFrom = extending ? new Date(existing.endDate) : new Date();
  const endDate = isSprint
    ? new Date(Math.max(+sprintEnd, extending ? +new Date(existing.endDate) : 0))
    : order.notes?.intro === "1"
      ? new Date(+introFrom + INTRO_DAYS * 864e5)
      : monthlyEndDate(months, existing);

  // Only update if this payment hasn't been applied yet (guards against the
  // browser check and the webhook arriving at the same moment).
  const claimed = await prisma.subscription.updateMany({
    where: { userId, OR: [{ razorpayPaymentId: null }, { razorpayPaymentId: { not: paymentId } }] },
    data: {
      plan: isSprint ? "SPRINT" : "MONTHLY",
      amount: order.amount,
      status: "active",
      startDate,
      endDate,
      razorpayOrderId: order.id,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature || "webhook",
      expiryReminderSent: false,
    },
  });
  const subscription = await prisma.subscription.findUnique({ where: { userId } });
  if (!claimed.count) {
    payLog("already_paid", ids);
    return { ok: true, subscription, already: true };
  }
  payLog("PAID", { ...ids, plan: isSprint ? "SPRINT" : "MONTHLY", months, amount: `${(order.amount / 100).toFixed(2)}INR`, till: endDate?.toISOString?.().slice(0, 10) });

  // Refer & Earn: +15 days to whoever referred this student (once).
  await grantReferralReward(userId).catch((e) => console.warn("Referral reward failed:", e.message));

  // Best-effort: let Raise Academy know this student now has an active YNeet plan,
  // so their Raise Academy dashboard button can say "Continue" instead of "Start".
  try {
    const base = process.env.RAISE_ACADEMY_API_URL;
    if (base && process.env.INTERNAL_SERVICE_KEY) {
      await axios.post(
        `${base}/auth/internal/yneet-subscription`,
        { userId, subscribed: true },
        { headers: { "X-Internal-Key": process.env.INTERNAL_SERVICE_KEY }, timeout: 5000 }
      );
    }
  } catch (e) {
    console.warn("Could not sync subscription flag back to Raise Academy:", e.message);
  }

  return { ok: true, subscription };
}

// Razorpay webhook backstop for yneet.in student / parent-link orders: switches
// the plan on even if the student closed the page before the browser check ran.
// The webhook's signature is checked by the caller (portalController.webhook).
// Returns null when the order isn't a yneet.in subscription order.
async function activateFromWebhook(orderId, paymentId) {
  const order = await razorpay.orders.fetch(orderId);
  const n = order.notes || {};
  if (!n.userId || n.portal || n.source) return null; // partner portal / institute orders are handled elsewhere
  return applyPaidSubscription(String(n.userId), order, paymentId, null, n.payer === "parent" ? "webhook_parent" : "webhook");
}

// Creates a Razorpay order for `months` of the student's class tier and remembers
// it as the pending order. Shared by the student's checkout and the parent link.
async function createOrderFor(user, plan, months, extraNotes = {}) {
  const sprint = plan === "SPRINT" ? sprintFor(user.profile?.class) : null;
  if (plan === "SPRINT" && !sprint) throw new Error("Sprint not available for this class");
  if (sprint) months = 1;
  // ₹99 first month (30 days) for a student who has never paid — checked against the saved row.
  const savedSub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  const intro = !sprint && months === 1 ? introFor(user.profile?.class, savedSub) : null;
  const amount = sprint ? sprint.price * 100 : intro ? intro.price * 100 : getAmountPaise(user.profile?.class, months);
  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: `yneet_${user.id}_${Date.now()}`.slice(0, 40),
    notes: { userId: user.id, plan, months: String(months), ...(sprint ? { sprintEnd: sprint.endDate.toISOString() } : {}), ...(intro ? { intro: "1" } : {}), ...extraNotes },
  });
  // Only the pending order id is stored — the current plan (e.g. an active trial)
  // stays untouched until the payment is verified.
  payLog("order_created", { via: extraNotes.payer || "student", user: user.id, months, amount: `${(amount / 100).toFixed(2)}INR`, order: order.id });
  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: { razorpayOrderId: order.id },
    create: { userId: user.id, razorpayOrderId: order.id },
  });
  return { orderId: order.id, amount, currency: "INR", keyId: process.env.RAZORPAY_KEY_ID, plan, months };
}

// POST /api/v1/subscription/verify
// { razorpay_order_id, razorpay_payment_id, razorpay_signature }
// Verifies the payment signature, then activates the subscription with the
// correct end date for the plan that was purchased.
exports.verifyPayment = async (req, res) => {
  try {
    const r = await activatePaidOrder(req.user.id, req.body || {});
    if (!r.ok) return res.status(r.status).json({ success: false, message: r.message });
    res.json({ success: true, subscription: r.subscription });
  } catch (err) {
    payError("verify_crashed", { via: "student", user: req.user?.id, order: req.body?.razorpay_order_id, payment: req.body?.razorpay_payment_id, reason: err?.error?.description || err.message });
    console.error("verifyPayment error:", err);
    res.status(500).json({ success: false, message: "Payment verification failed" });
  }
};

// exported for tests
exports._internal = { monthlyEndDate, trialEligible, trialWindow, monthsOf, endOfMonth };
exports.activatePaidOrder = activatePaidOrder;
exports.activateFromWebhook = activateFromWebhook;
exports.createOrderFor = createOrderFor;
exports.PLANS = PLANS;
exports.monthsOf = monthsOf;
