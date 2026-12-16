// Public "pay for my child" page API (app.yneet.in/pay/<token>) — no login.
// The token identifies one student (utils/parentPay.js). A parent sees the
// child's first name, last 7 days of practice and plan, picks months and pays;
// the payment activates the student's plan exactly like their own checkout.
const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { userIdFromToken, planOf } = require("../utils/parentPay");
const { tierFor, priceTable } = require("../utils/pricing");
const { activatePaidOrder, createOrderFor, monthsOf } = require("../controllers/subscriptionController");
const { payError } = require("../utils/paylog");
const { buildParentReport } = require("../utils/parentReport");

const CLASS_LABEL = (c) => (c === "Dropper" ? "Dropper" : c ? `Class ${String(c).replace(/\D/g, "")}` : "");

async function studentFor(req, res) {
  const userId = userIdFromToken(req.params.token);
  if (!userId) { res.status(404).json({ success: false, message: "This payment link is not valid." }); return null; }
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true, subscription: true } });
  if (!user) { res.status(404).json({ success: false, message: "This payment link is not valid." }); return null; }
  return user;
}

// GET /api/v1/parent-pay/:token
router.get("/:token", async (req, res) => {
  try {
    const user = await studentFor(req, res);
    if (!user) return;
    const tier = tierFor(user.profile?.class);
    const week = await buildParentReport(user.id).catch(() => null);
    res.json({
      success: true,
      student: { firstName: (user.name || "").split(" ")[0] || user.name, classLabel: CLASS_LABEL(user.profile?.class) },
      tier: { key: tier.key, label: tier.label, free: !!tier.free },
      prices: tier.free ? [] : priceTable(tier).filter((p) => [1, 6, 12].includes(p.months)),
      plan: planOf(user.subscription, user.profile?.class),
      week: week ? { activeDays: week.activeDays, tests: week.tests, avgPct: week.avgPct, weakChapters: (week.weakChapters || []).slice(0, 3) } : null,
    });
  } catch (err) {
    console.error("parent-pay get:", err.message);
    res.status(500).json({ success: false, message: "Could not load this page. Please try again." });
  }
});

// POST /api/v1/parent-pay/:token/checkout { months }
router.post("/:token/checkout", async (req, res) => {
  try {
    const user = await studentFor(req, res);
    if (!user) return;
    if (tierFor(user.profile?.class).free) return res.status(400).json({ success: false, message: "YNeet is free for Class 6–8 — no payment needed." });
    const order = await createOrderFor(user, "MONTHLY", monthsOf(req.body?.months), { payer: "parent" });
    res.json({ success: true, ...order, studentName: user.name });
  } catch (err) {
    payError("order_failed", { via: "parent", reason: err?.error?.description || err.message });
    console.error("parent-pay checkout:", err.message);
    res.status(500).json({ success: false, message: "Could not start the payment. Please try again." });
  }
});

// POST /api/v1/parent-pay/:token/verify { razorpay_order_id, razorpay_payment_id, razorpay_signature }
router.post("/:token/verify", async (req, res) => {
  try {
    const user = await studentFor(req, res);
    if (!user) return;
    const r = await activatePaidOrder(user.id, req.body || {}, "parent");
    if (!r.ok) return res.status(r.status).json({ success: false, message: r.message });
    console.log(`Parent payment: plan activated for ${user.id} till ${r.subscription.endDate?.toISOString?.() || r.subscription.endDate}`);
    res.json({ success: true, endDate: r.subscription.endDate });
  } catch (err) {
    payError("verify_crashed", { via: "parent", order: req.body?.razorpay_order_id, payment: req.body?.razorpay_payment_id, reason: err.message });
    console.error("parent-pay verify:", err.message);
    res.status(500).json({ success: false, message: "Payment received but activation failed. Please contact YNeet on WhatsApp with the payment ID." });
  }
});

module.exports = router;
