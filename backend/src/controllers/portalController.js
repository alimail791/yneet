// Student side of a white-label partner portal: branding, phone + password
// sign-up / login, and paying the partner's monthly price.
//
// Portal students are normal YNeet users (same tests, same APIs, same `protect`
// middleware) with User.partnerId set. They never have a Raise Academy account:
// their session token is signed here with the shared JWT_SECRET.
const bcrypt = require("bcryptjs");
const { payLog, payError } = require("../utils/paylog");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const P = require("../utils/partners");
const { prisma } = P;

const CLASSES = ["9th", "10th", "11th", "12th", "Dropper"];

const newSession = async (userId) => {
  const sid = crypto.randomBytes(12).toString("hex");
  await prisma.user.update({ where: { id: userId }, data: { sessionId: sid } });
  return jwt.sign({ id: userId, sid }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// The browser's own id (kept in localStorage). Without one, fall back to the
// browser fingerprint (not the IP, which changes on mobile data) — prefixed so
// it is never mistaken for a shared device across different students.
const deviceIdOf = (req) => P.clean(req.body?.deviceId, 64) || `ua:${crypto.createHash("sha256").update(req.get("user-agent") || "").digest("hex").slice(0, 29)}`;
const recordDevice = async (req, userId) => {
  const deviceId = deviceIdOf(req);
  await prisma.partnerDevice.upsert({
    where: { userId_deviceId: { userId, deviceId } },
    update: { lastSeen: new Date(), ip: req.ip, userAgent: P.clean(req.get("user-agent"), 300) },
    create: { userId, deviceId, ip: req.ip, userAgent: P.clean(req.get("user-agent"), 300) },
  }).catch((e) => console.warn("portal device record failed:", e.message));
};

// GET /api/v1/portal/brand
exports.brand = (req, res) => res.json({ success: true, brand: P.brandView(req.partner) });

// POST /api/v1/portal/register { name, phone, password, classLevel, examYear, deviceId }
exports.register = async (req, res) => {
  try {
    const partner = req.partner;
    const name = P.clean(req.body.name, 80);
    const phone = P.phone10(req.body.phone);
    const password = String(req.body.password || "");
    const classLevel = CLASSES.includes(req.body.classLevel) ? req.body.classLevel : "12th";
    const examYear = Math.min(2040, Math.max(2025, parseInt(req.body.examYear, 10) || new Date().getFullYear() + 1));
    const errors = [];
    if (name.length < 2) errors.push("Enter your full name");
    if (!phone) errors.push("Enter a valid 10-digit mobile number");
    if (password.length < 6) errors.push("Password must be at least 6 characters");
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(". ") });

    const exists = await prisma.user.findFirst({ where: { partnerId: partner.id, phone } });
    if (exists) return res.status(409).json({ success: false, message: "This number is already registered. Please log in." });

    const id = `pt_${crypto.randomBytes(10).toString("hex")}`;
    const now = new Date();
    // One free trial per device: a second account made on the same phone starts without one.
    const repeat = P.clean(req.body?.deviceId, 64) && await P.deviceHadTrial(partner.id, P.clean(req.body.deviceId, 64)).catch(() => false);
    const trial = partner.trialDays > 0 && !repeat
      ? { plan: "PARTNER_TRIAL", status: "active", amount: 0, startDate: now, endDate: new Date(now.getTime() + partner.trialDays * P.DAY) }
      : { plan: "NONE", status: "inactive" };
    await prisma.user.create({
      data: {
        id, name, phone,
        email: `${id}@partner.invalid`,
        isVerified: true,
        partnerId: partner.id,
        passwordHash: await bcrypt.hash(password, 10),
        profile: { create: { class: classLevel, examYear, phone, weakSubjects: [], strongSubjects: [] } },
        subscription: { create: trial },
        streak: { create: {} },
        xp: { create: {} },
      },
    });
    await recordDevice(req, id);
    res.status(201).json({ success: true, token: await newSession(id) });
  } catch (err) {
    console.error("portal register error:", err);
    res.status(500).json({ success: false, message: "Could not create your account. Please try again." });
  }
};

// POST /api/v1/portal/login { phone, password, deviceId }
exports.login = async (req, res) => {
  try {
    const phone = P.phone10(req.body.phone);
    const user = phone && await prisma.user.findFirst({ where: { partnerId: req.partner.id, phone } });
    const ok = user?.passwordHash && await bcrypt.compare(String(req.body.password || ""), user.passwordHash);
    if (!ok) return res.status(401).json({ success: false, message: "Wrong mobile number or password." });
    if (user.blockedAt) return res.status(403).json({ success: false, message: "Your login has been switched off. Please contact support." });
    // One phone per account: once a login is used on a device, other devices are refused
    // until the partner presses "Reset phone" (accounts used on several devices before
    // this rule stay on the one used most recently).
    const current = await prisma.partnerDevice.findFirst({ where: { userId: user.id }, orderBy: { lastSeen: "desc" }, select: { deviceId: true } });
    if (current && current.deviceId !== deviceIdOf(req)) {
      const who = req.partner.supportWhatsapp ? ` on WhatsApp ${req.partner.supportWhatsapp}` : "";
      return res.status(403).json({ success: false, code: "OTHER_DEVICE", message: `This account is already in use on another phone. Only one phone is allowed per account. If you changed your phone, ask ${req.partner.brandName}${who} to reset your phone.` });
    }
    await startTrialIfNew(req.partner, user.id, P.clean(req.body?.deviceId, 64));
    await recordDevice(req, user.id);
    res.json({ success: true, token: await newSession(user.id) });
  } catch (err) {
    console.error("portal login error:", err);
    res.status(500).json({ success: false, message: "Could not log in. Please try again." });
  }
};

// The partner's free trial starts at a student's first login, once: only for a
// student who has never had a plan (e.g. added by the partner from the dashboard).
async function startTrialIfNew(partner, userId, deviceId) {
  if (!(partner.trialDays > 0)) return;
  if (await P.deviceHadTrial(partner.id, deviceId, userId).catch(() => false)) return;
  const now = new Date();
  await prisma.subscription.updateMany({
    where: { userId, plan: "NONE" },
    data: { plan: "PARTNER_TRIAL", status: "active", amount: 0, startDate: now, endDate: new Date(now.getTime() + partner.trialDays * P.DAY) },
  }).catch((e) => console.warn("portal trial start failed:", e.message));
}

// Logged-in student of THIS portal only.
exports.ownStudent = (req, res, next) => {
  if (req.user?.partnerId !== req.partner.id) return res.status(403).json({ success: false, message: "Please log in on this portal." });
  next();
};

// POST /api/v1/portal/checkout { months }
exports.checkout = async (req, res) => {
  try {
    const partner = req.partner;
    if (partner.payoutMode === "credits") return res.status(400).json({ success: false, message: `Please contact ${partner.brandName} to activate your plan.` });
    const months = [1, 3, 6, 12].includes(parseInt(req.body.months, 10)) ? parseInt(req.body.months, 10) : 1;
    const split = P.studentSplit(partner, months);
    // Split mode needs a Route linked account; until the admin adds it, the
    // share is paid in the weekly payout instead.
    const mode = partner.payoutMode === "split" && partner.razorpayAccountId ? "split" : "weekly";
    const orderReq = {
      amount: split.amount, currency: "INR",
      receipt: `pt_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
      notes: { portal: "1", partnerId: partner.id, userId: req.user.id, months: String(months) },
    };
    if (mode === "split" && split.partnerShare > 0) {
      const hold = P.cfg.holdDays();
      orderReq.transfers = [{
        account: partner.razorpayAccountId, amount: split.partnerShare, currency: "INR",
        notes: { partnerId: partner.id, userId: req.user.id },
        ...(hold > 0 ? { on_hold: 1, on_hold_until: Math.floor(Date.now() / 1000) + hold * 86400 } : { on_hold: 0 }),
      }];
    }
    const order = await P.rzp().orders.create(orderReq);
    payLog("order_created", { via: "portal", partner: partner.id, user: req.user.id, months, amount: `${(split.amount / 100).toFixed(2)}INR`, payout: mode, order: order.id });
    await prisma.partnerPayment.create({
      data: {
        partnerId: partner.id, userId: req.user.id, kind: "student", months, payoutMode: mode,
        amount: split.amount, platformFee: split.platformFee, gatewayFee: split.gatewayFee, partnerShare: split.partnerShare,
        razorpayOrderId: order.id, transferStatus: orderReq.transfers ? "created" : null,
      },
    });
    res.json({
      success: true, orderId: order.id, amount: split.amount, currency: "INR", keyId: process.env.RAZORPAY_KEY_ID, months,
      name: partner.brandName, image: partner.logoUrl && /^https:\/\//.test(partner.logoUrl) ? partner.logoUrl : undefined,
      prefill: { name: req.user.name, contact: req.user.phone || "" },
    });
  } catch (err) {
    payError("order_failed", { via: "portal", partner: req.partner?.id, user: req.user?.id, reason: err?.error?.description || err.message });
    console.error("portal checkout error:", err.error || err);
    res.status(500).json({ success: false, message: "Could not start the payment. Please try again." });
  }
};

// POST /api/v1/portal/verify { razorpay_order_id, razorpay_payment_id, razorpay_signature }
exports.verify = async (req, res) => {
  try {
    const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = req.body || {};
    if (!P.verifySignature(o, p, s)) {
      payError("verify_bad_signature", { via: "portal", user: req.user.id, order: o, payment: p });
      return res.status(400).json({ success: false, message: "Payment could not be verified." });
    }
    const pay = await prisma.partnerPayment.findUnique({ where: { razorpayOrderId: o } });
    if (!pay || pay.userId !== req.user.id) {
      payError("verify_order_mismatch", { via: "portal", user: req.user.id, order: o, payment: p });
      return res.status(400).json({ success: false, message: "Order mismatch" });
    }
    const r = await P.applyPaidOrder(o, p, "portal_verify");
    if (!r.ok) return res.status(r.status || 400).json({ success: false, message: r.message });
    const subscription = await prisma.subscription.findUnique({ where: { userId: req.user.id } });
    res.json({ success: true, subscription });
  } catch (err) {
    payError("verify_crashed", { via: "portal", order: req.body?.razorpay_order_id, payment: req.body?.razorpay_payment_id, reason: err.message });
    console.error("portal verify error:", err);
    res.status(500).json({ success: false, message: "Payment verification failed. If money was taken, it will be applied automatically within a few minutes." });
  }
};

// POST /api/v1/portal/razorpay-webhook  (raw body; Razorpay dashboard → Webhooks)
// Events: payment.captured, transfer.processed, transfer.failed, transfer.reversed.
// Applies a paid order even if the student closed the browser before /verify.
exports.webhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      payError("webhook_no_secret", { hint: "set_RAZORPAY_WEBHOOK_SECRET" });
      return res.status(503).json({ ok: false });
    }
    const raw = req.body instanceof Buffer ? req.body : Buffer.from(String(req.body || ""));
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    const got = String(req.get("x-razorpay-signature") || "");
    if (expected.length !== got.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(got))) {
      payError("webhook_bad_signature");
      return res.status(400).json({ ok: false });
    }
    const evt = JSON.parse(raw.toString("utf8"));
    const ent = evt.payload?.payment?.entity || {};
    payLog("webhook_received", {
      event: evt.event,
      order: ent.order_id,
      payment: ent.id,
      amount: ent.amount != null ? `${(ent.amount / 100).toFixed(2)}${ent.currency || ""}` : undefined,
      method: ent.method,
      status: ent.status,
    });
    if (evt.event === "payment.failed") {
      payError("payment_failed", { order: ent.order_id, payment: ent.id, method: ent.method, reason: ent.error_description || ent.error_reason || ent.error_code });
    }
    if (evt.event === "payment.captured") {
      const pay = evt.payload?.payment?.entity;
      if (pay?.order_id && await prisma.partnerPayment.findUnique({ where: { razorpayOrderId: pay.order_id } })) {
        await P.applyPaidOrder(pay.order_id, pay.id, "webhook");
      } else if (pay?.order_id) {
        // yneet.in student / parent-link order: switch the plan on here too, in case
        // the student closed the page before the browser check ran.
        const r = await require("./subscriptionController").activateFromWebhook(pay.order_id, pay.id);
        if (!r) payLog("webhook_other_order", { order: pay.order_id, payment: pay.id, source: pay.notes?.source });
      }
    } else if (/^transfer\.(processed|failed|reversed)$/.test(evt.event)) {
      const t = evt.payload?.transfer?.entity;
      const source = t?.source;
      if (source) {
        const status = evt.event.split(".")[1];
        await prisma.partnerPayment.updateMany({ where: { OR: [{ razorpayOrderId: source }, { razorpayPaymentId: source }] }, data: { transferStatus: status } });
        if (status === "failed") {
          // Money stayed with YNeet: owe it to the partner in the weekly payout instead.
          const pay = await prisma.partnerPayment.findFirst({ where: { OR: [{ razorpayOrderId: source }, { razorpayPaymentId: source }] } });
          if (pay) {
            const done = await prisma.partnerLedger.findFirst({ where: { paymentId: pay.id, type: "adjustment", note: "transfer_failed" } });
            if (!done) await prisma.partnerLedger.create({ data: { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "adjustment", amount: pay.partnerShare, owed: true, note: "transfer_failed" } });
            require("../utils/ownerAlert").ownerAlert("Partner transfer failed", `Order ${pay.razorpayOrderId}: ₹${(pay.partnerShare / 100).toFixed(2)} moved to the weekly payout. Check the partner's Route account.`);
          }
        }
      }
    }
    res.json({ ok: true });
  } catch (err) {
    payError("webhook_crashed", { reason: err.message });
    console.error("razorpay webhook error:", err);
    res.status(500).json({ ok: false });
  }
};
