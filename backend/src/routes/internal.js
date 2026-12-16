const router = require("express").Router();
const { payLog, payError } = require("../utils/paylog");
const { applyInstituteAccess } = require("../utils/instituteAccess");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Server-to-server only (Raise Academy backend), shared INTERNAL_SERVICE_KEY.
router.use((req, res, next) => {
  const key = req.headers["x-internal-key"];
  if (!process.env.INTERNAL_SERVICE_KEY || key !== process.env.INTERNAL_SERVICE_KEY) return res.status(401).json({ success: false, message: "Unauthorized" });
  next();
});

// POST /api/v1/internal/institute-access  { userId, active, endDate }
// If the student has never opened YNeet yet there is no row; the SSO bridge
// applies the plan on their first login instead.
router.post("/institute-access", async (req, res) => {
  try {
    const { userId, active, endDate } = req.body || {};
    if (!userId) return res.status(400).json({ success: false, message: "userId is required" });
    const sub = await applyInstituteAccess(String(userId), !!active, endDate);
    res.json({ success: true, provisioned: !!sub, plan: sub?.plan || null, status: sub?.status || null });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/institute-progress  { userIds: [] } — summary for an institute's students
router.post("/institute-progress", async (req, res) => {
  try {
    const { institutesSummary } = require("../utils/instituteProgress");
    const ids = Array.isArray(req.body?.userIds) ? req.body.userIds : [];
    res.json({ success: true, ...(await institutesSummary(ids)) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/institute-student  { userId } — one student's tests and weak chapters
router.post("/institute-student", async (req, res) => {
  try {
    const { studentDetail } = require("../utils/instituteProgress");
    if (!req.body?.userId) return res.status(400).json({ success: false, message: "userId is required" });
    res.json({ success: true, ...(await studentDetail(req.body.userId)) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/allindia-results { date? } — every ranked student of an
// All-India mock (default: the latest finished Sunday). Raise Academy maps the
// students to their institutes for institute ranks and the Monday report.
router.post("/allindia-results", async (req, res) => {
  try {
    const A = require("../utils/allIndia");
    const date = /^\d{4}-\d{2}-\d{2}$/.test(req.body?.date || "") ? req.body.date : A.lastFinishedSunday();
    const test = await A.findTest(date);
    const next = { date: A.thisSunday(), label: A.prettyDate(A.thisSunday()) };
    if (!test) return res.json({ success: true, date, label: A.prettyDate(date), found: false, takers: 0, rows: [], next });
    const rows = await A.rankedRows(test);
    const takers = rows.length;
    res.json({
      success: true, date, label: A.prettyDate(date), found: true, title: test.title, totalMarks: test.totalMarks, takers, next,
      rows: rows.map((r, i) => ({
        userId: r.userId, rank: i + 1, score: r.score, accuracy: Math.round(r.accuracy || 0),
        percentile: takers > 1 ? Math.round(((takers - 1 - i) / (takers - 1)) * 1000) / 10 : 100,
      })),
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/trials-ending { days } — free trials (TRIAL_30D, still
// active) ending within the next `days` days (default 7), soonest first.
// Used by the Raise Academy admin dashboard's "Trials ending this week" tile.
router.post("/trials-ending", async (req, res) => {
  try {
    const days = Math.min(Math.max(parseInt(req.body?.days, 10) || 7, 1), 60);
    const now = new Date();
    const rows = await prisma.subscription.findMany({
      where: { plan: "TRIAL_30D", status: "active", endDate: { gt: now, lte: new Date(now.getTime() + days * 864e5) } },
      orderBy: { endDate: "asc" },
      take: 200,
      select: { userId: true, endDate: true, user: { select: { name: true, phone: true } } },
    });
    res.json({ success: true, days, trials: rows.map((r) => ({ userId: r.userId, endDate: r.endDate, name: r.user?.name || "", phone: r.user?.phone || "" })) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/delete-user { userId } — Raise Academy admin deleted the student.
router.post("/delete-user", async (req, res) => {
  try {
    const userId = String(req.body?.userId || "");
    if (!userId) return res.status(400).json({ success: false, message: "userId is required" });
    const r = await prisma.user.deleteMany({ where: { id: userId, role: { not: "admin" } } });
    res.json({ success: true, deleted: r.count });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/parent-contact { userId, parentEmail } — set by an institute.
// A new/changed email gets this week's report straight away, then weekly.
router.post("/parent-contact", async (req, res) => {
  try {
    const userId = String(req.body?.userId || "");
    const email = String(req.body?.parentEmail || "").trim().toLowerCase() || null;
    if (!userId) return res.status(400).json({ success: false, message: "userId is required" });
    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) return res.json({ success: true, provisioned: false }); // applied at first login via /auth/me
    if ((profile.parentEmail || null) === email) return res.json({ success: true, provisioned: true, changed: false });
    await prisma.profile.update({ where: { userId }, data: { parentEmail: email, lastParentDigestSent: null } });
    let sent = false;
    if (email) {
      try {
        const { buildParentReport } = require("../utils/parentReport");
        const { sendParentDigest } = require("../utils/mailer");
        await sendParentDigest(email, await buildParentReport(userId));
        await prisma.profile.update({ where: { userId }, data: { lastParentDigestSent: new Date() } });
        sent = true;
      } catch (e) { console.warn("First parent report (institute) failed:", e.message); }
    }
    res.json({ success: true, provisioned: true, changed: true, sent });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/growth { from, to } (ISO) — numbers for Raise Academy's weekly
// growth summary: payments (from Razorpay, incl. how many a parent paid via the
// parent link), trials started, students who practised and tests taken.
router.post("/growth", async (req, res) => {
  try {
    const from = new Date(req.body?.from), to = new Date(req.body?.to);
    if (isNaN(from) || isNaN(to)) return res.status(400).json({ success: false, message: "from/to required" });
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    let payments = { count: 0, revenue: 0, byParent: 0, byMonths: {}, error: null };
    try {
      const Razorpay = require("razorpay");
      const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
      for (let skip = 0; skip < 1000; skip += 100) {
        const page = await rzp.orders.all({ from: Math.floor(from / 1000), to: Math.floor(to / 1000), count: 100, skip });
        for (const o of page.items || []) {
          if (o.status !== "paid" || !o.notes?.userId) continue;
          payments.count++; payments.revenue += o.amount_paid / 100;
          if (o.notes.payer === "parent") payments.byParent++;
          const m = String(o.notes.months || "1"); payments.byMonths[m] = (payments.byMonths[m] || 0) + 1;
        }
        if ((page.items || []).length < 100) break;
      }
    } catch (e) { payments.error = e.message; }
    const range = { gte: from, lt: to };
    const [trials, attempts, practisers, quizzers] = await Promise.all([
      prisma.subscription.count({ where: { plan: { startsWith: "TRIAL" }, startDate: range } }),
      prisma.attempt.count({ where: { status: "submitted", submittedAt: range } }),
      prisma.attempt.findMany({ where: { status: "submitted", submittedAt: range }, select: { userId: true }, distinct: ["userId"] }),
      prisma.quizResult.findMany({ where: { createdAt: range }, select: { userId: true }, distinct: ["userId"] }),
    ]);
    const active = new Set([...practisers, ...quizzers].map((x) => x.userId)).size;
    res.json({ success: true, payments, trials, tests: attempts, activeStudents: active });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/parent-status { userIds: [] } — last activity, plan and the
// parent payment link, for Raise Academy's parent WhatsApp alerts.
router.post("/parent-status", async (req, res) => {
  try {
    const { parentStatus } = require("../utils/parentPay");
    const ids = (Array.isArray(req.body?.userIds) ? req.body.userIds : []).slice(0, 500).map(String);
    const out = {};
    for (const id of ids) out[id] = await parentStatus(id).catch(() => null);
    res.json({ success: true, students: out });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/v1/internal/parent-report { userId } — this week's numbers + WhatsApp text
router.post("/parent-report", async (req, res) => {
  try {
    const { buildParentReport, reportText } = require("../utils/parentReport");
    const stats = await buildParentReport(String(req.body?.userId || ""));
    if (!stats) return res.json({ success: true, joined: false });
    res.json({ success: true, joined: true, stats, text: reportText(stats) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ───────── Razorpay for Raise Academy institute plans ─────────
// YNeet holds the Razorpay keys; Raise Academy asks for an order and later for
// verification, so the secret never leaves this service.
let rzp = null;
const razorpay = () => {
  if (!rzp) { const Razorpay = require("razorpay"); rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET }); }
  return rzp;
};

// POST /api/v1/internal/razorpay/order { amount (paise), receipt, notes }
router.post("/razorpay/order", async (req, res) => {
  try {
    const amount = Number(req.body?.amount);
    if (!Number.isInteger(amount) || amount < 100) return res.status(400).json({ success: false, message: "Invalid amount" });
    const order = await razorpay().orders.create({
      amount, currency: "INR",
      receipt: String(req.body?.receipt || `inst_${Date.now()}`).slice(0, 40),
      notes: { ...(req.body?.notes || {}), source: "raiseacademy-institute" },
    });
    payLog("order_created", { via: "raiseacademy_institute", amount: `${(order.amount / 100).toFixed(2)}INR`, order: order.id, receipt: order.receipt });
    res.json({ success: true, orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID });
  } catch (err) {
    payError("order_failed", { via: "raiseacademy_institute", reason: err?.error?.description || err.message });
    console.error("Institute razorpay order error:", err?.error || err.message);
    res.status(502).json({ success: false, message: "Could not start payment" });
  }
});

// POST /api/v1/internal/razorpay/verify { orderId, paymentId, signature }
// Checks the checkout signature AND asks Razorpay that this payment really is
// for this order and was paid, before anything is activated.
router.post("/razorpay/verify", async (req, res) => {
  try {
    const crypto = require("crypto");
    const { orderId, paymentId, signature } = req.body || {};
    if (!orderId || !paymentId || !signature) return res.status(400).json({ success: false, message: "Missing fields" });
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
    const sigOk = expected.length === String(signature).length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(String(signature)));
    if (!sigOk) {
      payError("verify_bad_signature", { via: "raiseacademy_institute", order: orderId, payment: paymentId });
      return res.json({ success: true, valid: false, reason: "signature" });
    }
    const payment = await razorpay().payments.fetch(paymentId);
    const paid = payment && payment.order_id === orderId && ["captured", "authorized"].includes(payment.status);
    (paid ? payLog : payError)(paid ? "PAID" : "verify_not_paid", {
      via: "raiseacademy_institute",
      amount: payment?.amount != null ? `${(payment.amount / 100).toFixed(2)}INR` : undefined,
      method: payment?.method,
      status: payment?.status,
      order: orderId,
      payment: paymentId,
    });
    res.json({ success: true, valid: !!paid, status: payment?.status, amount: payment?.amount, method: payment?.method, reason: paid ? null : "not paid" });
  } catch (err) {
    payError("verify_crashed", { via: "raiseacademy_institute", order: req.body?.orderId, payment: req.body?.paymentId, reason: err?.error?.description || err.message });
    console.error("Institute razorpay verify error:", err?.error || err.message);
    res.status(502).json({ success: false, message: "Could not verify payment" });
  }
});

// POST /api/v1/internal/recent-mistakes { userId, limit? } — the student's most
// recent wrong answers (one row per question), for ReKnow's Mistake Museum.
router.post("/recent-mistakes", async (req, res) => {
  try {
    const userId = String(req.body?.userId || "");
    if (!userId) return res.status(400).json({ success: false, message: "userId is required" });
    const limit = Math.min(Math.max(parseInt(req.body?.limit, 10) || 20, 1), 50);
    const rows = await prisma.mistake.findMany({
      where: { userId },
      orderBy: { lastSeen: "desc" },
      take: limit * 3,
      select: {
        questionId: true, count: true, lastSeen: true,
        question: { select: { subject: true, chapter: true, topic: true, questionText: true, optionA: true, optionB: true, optionC: true, optionD: true, correctOpt: true, explanation: true } },
      },
    });
    const seen = new Set();
    const mistakes = [];
    for (const r of rows) {
      if (seen.has(r.questionId) || !r.question) continue;
      seen.add(r.questionId);
      mistakes.push(r);
      if (mistakes.length >= limit) break;
    }
    res.json({ success: true, mistakes });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
