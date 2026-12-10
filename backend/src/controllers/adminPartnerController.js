// Admin → Partners: approve white-label partners, set their fee and Route
// account, see revenue, run and settle weekly payouts, refund payments.
const jwt = require("jsonwebtoken");
const P = require("../utils/partners");
const { prisma } = P;
const { ownerAlert } = require("../utils/ownerAlert");

const rupees = (paise) => Math.round(paise || 0) / 100;
const activeWhere = (extra = {}) => ({ status: "active", endDate: { gt: new Date() }, plan: "PARTNER", ...extra });

// GET /api/v1/admin/partners
exports.list = async (req, res) => {
  const partners = await prisma.partner.findMany({ orderBy: { createdAt: "desc" } });
  const ids = partners.map((p) => p.id);
  const [students, active, fees, owed] = await Promise.all([
    prisma.user.groupBy({ by: ["partnerId"], where: { partnerId: { in: ids } }, _count: { _all: true } }),
    prisma.subscription.findMany({ where: activeWhere({ user: { partnerId: { in: ids } } }), select: { user: { select: { partnerId: true } } } }),
    prisma.partnerLedger.groupBy({ by: ["partnerId"], where: { partnerId: { in: ids }, type: { in: ["platform_fee", "credit_purchase"] } }, _sum: { amount: true } }),
    prisma.partnerLedger.groupBy({ by: ["partnerId"], where: { partnerId: { in: ids }, owed: true, payoutId: null }, _sum: { amount: true } }),
  ]);
  const st = new Map(students.map((r) => [r.partnerId, r._count._all]));
  const ac = new Map();
  for (const s of active) ac.set(s.user.partnerId, (ac.get(s.user.partnerId) || 0) + 1);
  const fe = new Map(fees.map((r) => [r.partnerId, r._sum.amount || 0]));
  const ow = new Map(owed.map((r) => [r.partnerId, r._sum.amount || 0]));
  res.json({
    success: true,
    defaults: { platformFee: P.cfg.platformFee(), minPrice: P.cfg.minPrice(), holdDays: P.cfg.holdDays(), gatewayPct: P.cfg.gatewayPct(), baseDomain: P.cfg.baseDomain(), consoleHost: P.cfg.consoleHost(), cnameTarget: P.cfg.cnameTarget() },
    partners: partners.map((p) => ({
      id: p.id, slug: p.slug, name: p.name, brandName: p.brandName, email: p.email, phone: p.phone,
      platform: p.platform, channelUrl: p.channelUrl, followers: p.followers, city: p.city, status: p.status,
      payoutMode: p.payoutMode, studentPrice: p.studentPrice, platformFee: p.platformFee, razorpayAccountId: p.razorpayAccountId,
      upiId: p.upiId, pan: p.pan, bankAccountName: p.bankAccountName, bankAccountNo: p.bankAccountNo, bankIfsc: p.bankIfsc,
      customDomain: p.customDomain, domainVerified: !!p.domainVerifiedAt, portalUrl: P.portalUrl(p), createdAt: p.createdAt,
      students: st.get(p.id) || 0, activeLogins: ac.get(p.id) || 0, feesEarned: rupees(fe.get(p.id)), unsettled: rupees(ow.get(p.id)),
    })),
  });
};

// PUT /api/v1/admin/partners/:id { status, platformFee, payoutMode, razorpayAccountId, studentPrice, trialDays }
exports.update = async (req, res) => {
  const p = await prisma.partner.findUnique({ where: { id: req.params.id } });
  if (!p) return res.status(404).json({ success: false, message: "Partner not found" });
  const b = req.body || {};
  const data = {};
  if (b.status !== undefined) {
    if (!["pending", "approved", "suspended"].includes(b.status)) return res.status(400).json({ success: false, message: "Invalid status" });
    data.status = b.status;
    if (b.status === "approved" && !p.approvedAt) data.approvedAt = new Date();
  }
  if (b.platformFee !== undefined) { const v = parseInt(b.platformFee, 10); if (!(v >= 0 && v <= 5000)) return res.status(400).json({ success: false, message: "Fee must be 0–5000" }); data.platformFee = v; }
  if (b.studentPrice !== undefined) { const v = parseInt(b.studentPrice, 10); if (!(v >= 1 && v <= 20000)) return res.status(400).json({ success: false, message: "Price must be 1–20000" }); data.studentPrice = v; }
  if (b.trialDays !== undefined) data.trialDays = Math.min(30, Math.max(0, parseInt(b.trialDays, 10) || 0));
  if (b.payoutMode !== undefined) { if (!["split", "weekly", "credits"].includes(b.payoutMode)) return res.status(400).json({ success: false, message: "Invalid payout mode" }); data.payoutMode = b.payoutMode; }
  if (b.razorpayAccountId !== undefined) {
    const v = P.clean(b.razorpayAccountId, 40);
    if (v && !/^acc_[A-Za-z0-9]{8,}$/.test(v)) return res.status(400).json({ success: false, message: "Route account id looks like acc_XXXXXXXX" });
    data.razorpayAccountId = v || null;
  }
  if (b.slug !== undefined) {
    const s = P.slugify(b.slug);
    if (s.length < 3 || P.RESERVED.has(s)) return res.status(400).json({ success: false, message: "Slug must be 3+ letters/digits and not reserved" });
    if (await prisma.partner.findFirst({ where: { slug: s, NOT: { id: p.id } } })) return res.status(409).json({ success: false, message: "Slug taken" });
    data.slug = s;
  }
  const updated = await prisma.partner.update({ where: { id: p.id }, data });
  P.forget(p);
  if (data.status === "approved" && p.status !== "approved") {
    ownerAlert("Partner approved", `${updated.brandName} is live: ${P.portalUrl(updated)}\nTell them on WhatsApp: ${updated.phone}`);
  }
  res.json({ success: true, partner: { ...updated, passwordHash: undefined, codeHash: undefined } });
};

// GET /api/v1/admin/partners/summary — platform-fee revenue across partners
exports.summary = async (req, res) => {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 3600e3);
  const today = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - 5.5 * 3600e3);
  const week = new Date(today.getTime() - ((ist.getUTCDay() + 6) % 7) * P.DAY);
  const month = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - 5.5 * 3600e3);
  const fee = (from) => prisma.partnerLedger.aggregate({ where: { type: { in: ["platform_fee", "credit_purchase"] }, createdAt: { gte: from } }, _sum: { amount: true } });
  const [t, w, m, active, partners, pending, owed, flags] = await Promise.all([
    fee(today), fee(week), fee(month),
    prisma.subscription.count({ where: activeWhere({ user: { partnerId: { not: null } } }) }),
    prisma.partner.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.partnerPayout.aggregate({ where: { status: "pending" }, _sum: { amount: true }, _count: { _all: true } }),
    prisma.partnerLedger.aggregate({ where: { owed: true, payoutId: null }, _sum: { amount: true } }),
    P.sharingFlags(null),
  ]);
  res.json({
    success: true,
    summary: {
      feesToday: rupees(t._sum.amount), feesThisWeek: rupees(w._sum.amount), feesThisMonth: rupees(m._sum.amount),
      activeLogins: active, partners: Object.fromEntries(partners.map((r) => [r.status, r._count._all])),
      pendingPayouts: { count: pending._count._all, amount: rupees(pending._sum.amount) }, unsettled: rupees(owed._sum.amount), flaggedLogins: flags.length,
    },
  });
};

// GET /api/v1/admin/partners/payouts?status=pending|paid
exports.payouts = async (req, res) => {
  const status = req.query.status === "paid" ? "paid" : "pending";
  const rows = await prisma.partnerPayout.findMany({
    where: { status }, orderBy: { createdAt: status === "paid" ? "desc" : "asc" }, take: 300,
    include: { partner: { select: { brandName: true, name: true, phone: true, upiId: true, bankAccountName: true, bankAccountNo: true, bankIfsc: true, pan: true } } },
  });
  res.json({ success: true, payouts: rows.map((r) => ({ ...r, amount: rupees(r.amount) })) });
};

// POST /api/v1/admin/partners/payouts/run — bundle everything owed up to last Sunday
exports.runPayouts = async (req, res) => {
  const created = await P.generatePartnerPayouts();
  res.json({ success: true, created: created.length });
};

// POST /api/v1/admin/partners/payouts/:id/paid { reference }
exports.markPaid = async (req, res) => {
  const reference = P.clean(req.body?.reference, 80);
  if (!reference) return res.status(400).json({ success: false, message: "Enter the UPI/bank reference (UTR)" });
  const r = await prisma.partnerPayout.updateMany({ where: { id: req.params.id, status: "pending" }, data: { status: "paid", reference, paidAt: new Date() } });
  if (!r.count) return res.status(404).json({ success: false, message: "Pending payout not found" });
  res.json({ success: true });
};

// GET /api/v1/admin/partners/:id/payments
exports.payments = async (req, res) => {
  const rows = await prisma.partnerPayment.findMany({ where: { partnerId: req.params.id, status: { not: "created" } }, orderBy: { paidAt: "desc" }, take: 300 });
  res.json({ success: true, payments: rows.map((p) => ({ ...p, amount: rupees(p.amount), platformFee: rupees(p.platformFee), gatewayFee: rupees(p.gatewayFee), partnerShare: rupees(p.partnerShare) })) });
};

// POST /api/v1/admin/partners/payments/:id/refund — full refund; reverses the Route transfer too
exports.refund = async (req, res) => {
  const pay = await prisma.partnerPayment.findUnique({ where: { id: req.params.id } });
  if (!pay || pay.status !== "paid" || !pay.razorpayPaymentId) return res.status(400).json({ success: false, message: "Only a paid payment can be refunded" });
  try {
    await P.rzp().payments.refund(pay.razorpayPaymentId, { amount: pay.amount, ...(pay.payoutMode === "split" ? { reverse_all: 1 } : {}), notes: { reason: P.clean(req.body?.reason, 100) || "refund" } });
  } catch (e) {
    return res.status(502).json({ success: false, message: `Razorpay refused the refund: ${e.error?.description || e.message}` });
  }
  await prisma.$transaction(async (tx) => {
    await tx.partnerPayment.update({ where: { id: pay.id }, data: { status: "refunded", ...(pay.payoutMode === "split" ? { transferStatus: "reversed" } : {}) } });
    if (pay.kind === "student") {
      // Weekly mode: take the share back from the next payout. Split mode: Razorpay reversed the transfer.
      await tx.partnerLedger.create({ data: { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "refund", amount: -pay.partnerShare, owed: pay.payoutMode === "weekly", note: `Refund of ${pay.months} month(s)` } });
      await tx.partnerLedger.create({ data: { partnerId: pay.partnerId, paymentId: pay.id, userId: pay.userId, type: "platform_fee", amount: -pay.platformFee, note: "Refunded" } });
      const sub = await tx.subscription.findUnique({ where: { userId: pay.userId } });
      if (sub?.endDate) {
        const end = new Date(Math.max(Date.now(), new Date(sub.endDate).getTime() - pay.months * 30 * P.DAY));
        await tx.subscription.update({ where: { userId: pay.userId }, data: { endDate: end, ...(end.getTime() <= Date.now() + 60e3 ? { status: "expired" } : {}) } });
      }
    } else {
      await tx.partnerLedger.create({ data: { partnerId: pay.partnerId, paymentId: pay.id, type: "credit_purchase", amount: -pay.amount, logins: -pay.months, note: "Credits refunded" } });
    }
  });
  res.json({ success: true });
};

// GET /api/v1/admin/partners/flags
exports.flags = async (req, res) => {
  const [flags, duplicates] = await Promise.all([P.sharingFlags(null), P.duplicateAccounts(null).catch(() => [])]);
  res.json({ success: true, flags, duplicates });
};

// POST /api/v1/admin/partners/:id/impersonate — a 2-hour partner-console token, for support
exports.impersonate = async (req, res) => {
  const p = await prisma.partner.findUnique({ where: { id: req.params.id } });
  if (!p) return res.status(404).json({ success: false, message: "Partner not found" });
  const secret = process.env.PARTNER_JWT_SECRET || `${process.env.JWT_SECRET}::partner`;
  res.json({ success: true, token: jwt.sign({ pid: p.id, typ: "partner", imp: req.user?.id || req.portalAdmin?.id || "admin" }, secret, { expiresIn: "2h" }) });
};
