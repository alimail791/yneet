const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { REFERRAL_DAYS, grantReferralReward } = require("../utils/referralReward");

exports.updateProfile = async (req, res) => {
  try {
    // NOTE: `class` is intentionally NOT accepted here. It's set once at
    // registration on the Raise Academy side and re-synced automatically on
    // every SSO login (see provisionFromRaiseAcademy in authController.js) —
    // letting students edit it here would break class-scoped content access.
    const { name, targetScore, currentScore, examYear, neetDate, studyHoursPerDay, weakSubjects, strongSubjects, phone, gender, place, parentEmail } = req.body;
    if (name) await prisma.user.update({ where: { id: req.user.id }, data: { name, phone, gender, place, neetDate } });
    const profile = await prisma.profile.upsert({
      where: { userId: req.user.id },
      update: { targetScore:parseInt(targetScore)||650, currentScore:parseInt(currentScore)||0, examYear:parseInt(neetDate?.split("-")[0])||2026, neetDate, studyHoursPerDay:parseFloat(studyHoursPerDay)||6, weakSubjects:weakSubjects||[], strongSubjects:strongSubjects||[], phone, gender, place, ...(parentEmail !== undefined && { parentEmail: parentEmail || null }) },
      create: { userId:req.user.id, targetScore:parseInt(targetScore)||650, examYear:2026, studyHoursPerDay:6, weakSubjects:[], strongSubjects:[], parentEmail: parentEmail || null },
    });
    res.json({ success: true, profile });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// GET /api/v1/user/referral — code, shareable link, and status of every friend
// referred so far. Each friend who verified (or paid) = REFERRAL_DAYS free days.
exports.getReferralInfo = async (req, res) => {
  try {
    const load = () => prisma.referral.findMany({
      where: { referrerId: req.user.id },
      include: { referred: { select: { name: true, isVerified: true } } },
      orderBy: { createdAt: "desc" },
    });
    let referrals = await load();
    // Friends who verified before this reward existed (or whose reward failed)
    // get paid out here, the next time the referrer opens the page.
    const owed = referrals.filter(r => !r.rewardGranted && r.referred.isVerified);
    if (owed.length) {
      for (const r of owed) await grantReferralReward(r.referredId).catch(() => {});
      referrals = await load();
    }
    const rewarded = referrals.filter(r => r.rewardGranted).length;
    res.json({
      success: true,
      referralCode: req.user.referralCode,
      registerUrl: `${process.env.RAISE_ACADEMY_FRONTEND_URL || ""}/register?ref=${req.user.referralCode}`,
      rewardDays: REFERRAL_DAYS,
      referrals: referrals.map(r => ({ name: r.referred.name, rewardGranted: r.rewardGranted, joinedAt: r.createdAt })),
      rewardedCount: rewarded,
      freeDaysEarned: rewarded * REFERRAL_DAYS,
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// ───────── Weekly parent report ─────────
const { buildParentReport, reportText } = require("../utils/parentReport");
const { sendParentDigest } = require("../utils/mailer");
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// GET /api/v1/user/parent-report — this week's numbers + ready-to-send WhatsApp text
exports.getParentReport = async (req, res) => {
  try {
    const stats = await buildParentReport(req.user.id);
    res.json({ success: true, parentEmail: req.user.profile?.parentEmail || "", lastSent: req.user.profile?.lastParentDigestSent || null, stats, text: reportText(stats) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// PUT /api/v1/user/parent-email { parentEmail } — "" removes it. Sends the first report right away.
exports.setParentEmail = async (req, res) => {
  try {
    const email = String(req.body.parentEmail || "").trim().toLowerCase();
    if (email && !validEmail(email)) return res.status(400).json({ success: false, message: "Enter a valid email address." });
    if (email && email === String(req.user.email).toLowerCase()) return res.status(400).json({ success: false, message: "Please enter your parent's email, not your own." });
    const before = req.user.profile?.parentEmail || "";
    await prisma.profile.update({ where: { userId: req.user.id }, data: { parentEmail: email || null, ...(email !== before && { lastParentDigestSent: null }) } });
    let sent = false;
    if (email && email !== before) {
      try {
        await sendParentDigest(email, await buildParentReport(req.user.id));
        await prisma.profile.update({ where: { userId: req.user.id }, data: { lastParentDigestSent: new Date() } });
        sent = true;
      } catch (e) { console.warn("First parent report failed:", e.message); }
    }
    res.json({ success: true, parentEmail: email, sent });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// POST /api/v1/user/parent-report/email — send now (at most once every 6 hours)
exports.emailParentReportNow = async (req, res) => {
  try {
    const email = req.user.profile?.parentEmail;
    if (!email) return res.status(400).json({ success: false, message: "Add your parent's email first." });
    const last = req.user.profile?.lastParentDigestSent;
    if (last && Date.now() - new Date(last).getTime() < 6 * 60 * 60 * 1000) return res.status(429).json({ success: false, message: "A report was sent recently. You can send another in a few hours." });
    await sendParentDigest(email, await buildParentReport(req.user.id));
    await prisma.profile.update({ where: { userId: req.user.id }, data: { lastParentDigestSent: new Date() } });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// POST /api/v1/user/next-class — the student moves up one class (7th → 8th,
// 11th → 12th, 12th → Dropper). Allowed once every ~5 months; see Raise Academy.
exports.moveToNextClass = async (req, res) => {
  try {
    const { nextClass, changeClass } = require("../utils/accountTools");
    const from = req.user.profile?.class;
    const to = nextClass(from);
    if (!to) return res.status(400).json({ success: false, message: "Dropper is the last level." });
    if (req.body?.to && req.body.to !== to) return res.status(400).json({ success: false, message: `You can move up to ${to} only.` });
    const r = await changeClass(req.user.id, to);
    res.json({ success: true, ...r });
  } catch (err) { res.status(err.status || 400).json({ success: false, message: err.message }); }
};

// GET / PUT /api/v1/user/parent-phone { parentPhone } — parent's WhatsApp for the weekly report.
exports.getParentPhone = async (req, res) => {
  try { res.json({ success: true, parentPhone: await require("../utils/accountTools").parentPhone(req.user.id) }); }
  catch (err) { res.status(err.status || 500).json({ success: false, message: err.message }); }
};
exports.setParentPhone = async (req, res) => {
  try { res.json({ success: true, parentPhone: await require("../utils/accountTools").parentPhone(req.user.id, String(req.body?.parentPhone || "")) }); }
  catch (err) { res.status(err.status || 500).json({ success: false, message: err.message }); }
};

// GET /api/v1/user/parent-pay-link — "Ask parent to pay": a payment link the parent
// can open without logging in, plus a ready WhatsApp message with this week's numbers.
exports.getParentPayLink = async (req, res) => {
  try {
    const { payUrl, planOf } = require("../utils/parentPay");
    const stats = await buildParentReport(req.user.id).catch(() => null);
    const plan = planOf(req.user.subscription, req.user.profile?.class);
    const url = payUrl(req.user.id);
    const end = plan.endDate ? new Date(plan.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "";
    const lines = [
      "Hi, I'm preparing for NEET on YNeet 📚",
      stats ? `This week: ${stats.activeDays}/7 study days, ${stats.tests} test${stats.tests === 1 ? "" : "s"}${stats.avgPct != null ? `, average ${stats.avgPct}%` : ""}.` : "",
      plan.active ? `My ${plan.trial ? "free trial" : "plan"} ends on ${end}.` : `My ${req.user.subscription?.plan?.startsWith?.("TRIAL") ? "free trial has" : "plan has"} ended.`,
      "Can you please continue it for me? You can see my progress and pay safely here (no login needed):",
      url,
    ].filter(Boolean);
    let parentPhone = null;
    try { parentPhone = await require("../utils/accountTools").parentPhone(req.user.id); }
    catch { /* the student picks the contact in WhatsApp instead */ }
    res.json({ success: true, url, text: lines.join("\n"), parentPhone });
  } catch (err) {
    console.error("parent-pay-link:", err.message);
    res.status(500).json({ success: false, message: "Could not make the link. Try again." });
  }
};
