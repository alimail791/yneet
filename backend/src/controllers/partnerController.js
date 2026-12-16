// Partner console: a white-label partner's own account, branding, students,
// results, money and payouts. Separate login (email + password) and its own
// token secret, so a partner token never passes student or admin checks.
const bcrypt = require("bcryptjs");
const { payLog, payError } = require("../utils/paylog");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const dns = require("dns").promises;
const P = require("../utils/partners");
const { prisma } = P;
const { ownerAlert } = require("../utils/ownerAlert");

const SECRET = () => process.env.PARTNER_JWT_SECRET || `${process.env.JWT_SECRET}::partner`;
const signPartner = (p, extra = {}) => jwt.sign({ pid: p.id, typ: "partner", ...extra }, SECRET(), { expiresIn: extra.imp ? "2h" : "30d" });
const CLASSES = ["9th", "10th", "11th", "12th", "Dropper"];
const rupees = (paise) => Math.round((paise || 0)) / 100;
const httpsUrl = (v) => {
  const s = P.clean(v, 300);
  if (!s) return null;
  try { const u = new URL(s.startsWith("http") ? s : `https://${s}`); return /^https?:$/.test(u.protocol) ? u.toString() : null; } catch { return null; }
};

function partnerView(p) {
  return {
    id: p.id, slug: p.slug, name: p.name, brandName: p.brandName, email: p.email, phone: p.phone,
    platform: p.platform, channelUrl: p.channelUrl, followers: p.followers, city: p.city,
    status: p.status, payoutMode: p.payoutMode, studentPrice: p.studentPrice, platformFee: p.platformFee, trialDays: p.trialDays,
    minPrice: P.cfg.minPrice(), routeReady: !!p.razorpayAccountId,
    pan: p.pan, upiId: p.upiId, bankAccountName: p.bankAccountName, bankAccountNo: p.bankAccountNo, bankIfsc: p.bankIfsc,
    logoUrl: p.logoUrl, primaryColor: p.primaryColor, supportWhatsapp: p.supportWhatsapp, supportEmail: p.supportEmail,
    about: p.about, refundPolicy: p.refundPolicy, footerText: p.footerText,
    customDomain: p.customDomain, domainVerified: !!p.domainVerifiedAt, cnameTarget: P.cfg.cnameTarget(),
    portalUrl: P.portalUrl(p), platformName: P.cfg.platformName(),
    agreementAccepted: !!p.agreementAcceptedAt, createdAt: p.createdAt,
  };
}

// ───────── Middleware ─────────
exports.partnerAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "Please log in" });
    const d = jwt.verify(token, SECRET());
    if (d.typ !== "partner") throw new Error("wrong token");
    const partner = await prisma.partner.findUnique({ where: { id: d.pid } });
    if (!partner) return res.status(401).json({ success: false, message: "Account not found" });
    if (partner.status === "suspended" && !d.imp) return res.status(403).json({ success: false, message: "Your partner account is suspended. Please contact support." });
    req.partner = partner;
    req.impersonated = !!d.imp;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Session expired — please log in again" });
  }
};
const approved = (req, res, next) => {
  if (req.partner.status !== "approved") return res.status(403).json({ success: false, message: "Your account is waiting for approval. You'll get a WhatsApp/email once it's live." });
  next();
};
exports.approved = approved;

// ───────── Account ─────────
// POST /api/v1/partner/apply
exports.apply = async (req, res) => {
  try {
    const b = req.body || {};
    const name = P.clean(b.name, 80);
    const brandName = P.clean(b.brandName, 60);
    const email = P.clean(b.email, 120).toLowerCase();
    const phone = P.phone10(b.phone);
    const password = String(b.password || "");
    const errors = [];
    if (name.length < 2) errors.push("Your name is required");
    if (brandName.length < 2) errors.push("Brand / channel name is required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter a valid email");
    if (!phone) errors.push("Enter a valid 10-digit WhatsApp number");
    if (password.length < 8) errors.push("Password must be at least 8 characters");
    if (b.acceptTerms !== true) errors.push("Please accept the partner agreement");
    if (errors.length) return res.status(400).json({ success: false, message: errors.join(". ") });
    if (await prisma.partner.findUnique({ where: { email } })) return res.status(409).json({ success: false, message: "An account with this email already exists — log in instead." });

    const partner = await prisma.partner.create({
      data: {
        name, brandName, email, phone,
        slug: await P.uniqueSlug(b.slug || brandName),
        passwordHash: await bcrypt.hash(password, 10),
        platform: P.clean(b.platform, 20) || null,
        channelUrl: httpsUrl(b.channelUrl),
        followers: Number.isFinite(+b.followers) && +b.followers > 0 ? Math.min(2e9, Math.round(+b.followers)) : null,
        city: P.clean(b.city, 60) || null,
        studentPrice: Math.max(P.cfg.minPrice(), 900),
        platformFee: P.cfg.platformFee(),
        trialDays: P.cfg.defaultTrialDays(),
        supportWhatsapp: phone,
        agreementAcceptedAt: new Date(),
        agreementIp: req.ip,
      },
    });
    ownerAlert("New partner signup", [
      `${partner.brandName} (${partner.name})`,
      `WhatsApp: ${partner.phone} · Email: ${partner.email}`,
      `${partner.platform || "—"} · ${partner.followers ? partner.followers.toLocaleString("en-IN") + " followers" : "followers not given"} · ${partner.city || ""}`,
      partner.channelUrl || "",
      `Approve: ${(process.env.FRONTEND_URL || "https://app.yneet.in")}/admin/partners`,
    ].filter(Boolean).join("\n"));
    res.status(201).json({ success: true, token: signPartner(partner), partner: partnerView(partner) });
  } catch (err) {
    console.error("partner apply error:", err);
    res.status(500).json({ success: false, message: "Could not create your account. Please try again." });
  }
};

// POST /api/v1/partner/login { email, password }
exports.login = async (req, res) => {
  // Log in with email or the WhatsApp number used at sign-up.
  const id = P.clean(req.body?.email, 120).toLowerCase();
  const phone = P.phone10(id);
  const partner = id && (phone
    ? await prisma.partner.findFirst({ where: { phone }, orderBy: { createdAt: "asc" } })
    : await prisma.partner.findUnique({ where: { email: id } }));
  const ok = partner && await bcrypt.compare(String(req.body?.password || ""), partner.passwordHash);
  if (!ok) return res.status(401).json({ success: false, message: "Wrong email/phone or password." });
  if (partner.status === "suspended") return res.status(403).json({ success: false, message: "Your partner account is suspended. Please contact support." });
  res.json({ success: true, token: signPartner(partner), partner: partnerView(partner) });
};

const hashCode = (c) => crypto.createHash("sha256").update(String(c)).digest("hex");
// POST /api/v1/partner/forgot-password { email }
exports.forgotPassword = async (req, res) => {
  const email = P.clean(req.body?.email, 120).toLowerCase();
  const partner = email && await prisma.partner.findUnique({ where: { email } });
  if (partner) {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    await prisma.partner.update({ where: { id: partner.id }, data: { codeHash: hashCode(code), codeExpires: new Date(Date.now() + 15 * 60e3), codeTries: 0 } });
    await require("../utils/mailer").sendPartnerCode(partner, code).catch((e) => console.error("partner reset email failed:", e.message));
  }
  res.json({ success: true, message: "If that email has an account, a 6-digit code has been sent to it." });
};
// POST /api/v1/partner/reset-password { email, code, password }
exports.resetPassword = async (req, res) => {
  const email = P.clean(req.body?.email, 120).toLowerCase();
  const password = String(req.body?.password || "");
  const partner = email && await prisma.partner.findUnique({ where: { email } });
  if (!partner?.codeHash || new Date(partner.codeExpires) < new Date()) return res.status(400).json({ success: false, message: "The code has expired. Ask for a new one." });
  if (partner.codeTries >= 5) return res.status(400).json({ success: false, message: "Too many wrong tries. Ask for a new code." });
  if (hashCode(String(req.body?.code || "").trim()) !== partner.codeHash) {
    await prisma.partner.update({ where: { id: partner.id }, data: { codeTries: { increment: 1 } } });
    return res.status(400).json({ success: false, message: "That code is not right." });
  }
  if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
  const p = await prisma.partner.update({ where: { id: partner.id }, data: { passwordHash: await bcrypt.hash(password, 10), codeHash: null, codeExpires: null, codeTries: 0 } });
  res.json({ success: true, token: signPartner(p), partner: partnerView(p) });
};

// POST /api/v1/partner/change-password { current, password }
exports.changePassword = async (req, res) => {
  const { current, password } = req.body || {};
  if (!req.impersonated && !(await bcrypt.compare(String(current || ""), req.partner.passwordHash))) return res.status(400).json({ success: false, message: "Current password is wrong." });
  if (String(password || "").length < 8) return res.status(400).json({ success: false, message: "New password must be at least 8 characters." });
  const p = await prisma.partner.update({ where: { id: req.partner.id }, data: { passwordHash: await bcrypt.hash(String(password), 10) } });
  res.json({ success: true, token: signPartner(p) });
};

// GET /api/v1/partner/me
exports.me = (req, res) => res.json({ success: true, partner: partnerView(req.partner), impersonated: req.impersonated });

// PUT /api/v1/partner/me  — branding, price, payout details (any subset)
exports.updateMe = async (req, res) => {
  try {
    const b = req.body || {};
    const data = {};
    const has = (k) => Object.prototype.hasOwnProperty.call(b, k);
    if (has("brandName")) { const v = P.clean(b.brandName, 60); if (v.length < 2) return res.status(400).json({ success: false, message: "Brand name is too short" }); data.brandName = v; }
    if (has("logoUrl")) {
      const v = String(b.logoUrl || "").trim();
      if (!v) data.logoUrl = null;
      else if (/^data:image\/(png|jpe?g|webp|svg\+xml);base64,/.test(v) && v.length <= 400000) data.logoUrl = v;
      else if (/^https:\/\//.test(v) && v.length <= 500) data.logoUrl = v;
      else return res.status(400).json({ success: false, message: "Logo must be an image under 300 KB (PNG, JPG, WEBP or SVG) or an https link." });
    }
    if (has("primaryColor")) { const c = P.hexColor(b.primaryColor); if (!c) return res.status(400).json({ success: false, message: "Colour must look like #2563eb" }); data.primaryColor = c; }
    if (has("supportWhatsapp")) data.supportWhatsapp = P.phone10(b.supportWhatsapp) || null;
    if (has("supportEmail")) { const e = P.clean(b.supportEmail, 120).toLowerCase(); data.supportEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null; }
    for (const [k, n] of [["about", 1500], ["refundPolicy", 3000], ["footerText", 200]]) if (has(k)) data[k] = P.clean(b[k], n) || null;
    if (has("studentPrice")) {
      const v = parseInt(b.studentPrice, 10);
      const min = Math.max(P.cfg.minPrice(), req.partner.platformFee + 50);
      if (!Number.isFinite(v) || v < min || v > 20000) return res.status(400).json({ success: false, message: `Price must be between ₹${min} and ₹20,000 per month.` });
      data.studentPrice = v;
    }
    if (has("trialDays")) data.trialDays = Math.min(14, Math.max(0, parseInt(b.trialDays, 10) || 0));
    if (has("payoutMode")) {
      if (!["split", "weekly", "credits"].includes(b.payoutMode)) return res.status(400).json({ success: false, message: "Invalid payout mode" });
      data.payoutMode = b.payoutMode;
    }
    if (has("pan")) { const v = P.clean(b.pan, 10).toUpperCase(); if (v && !/^[A-Z]{5}\d{4}[A-Z]$/.test(v)) return res.status(400).json({ success: false, message: "PAN looks wrong (e.g. ABCDE1234F)" }); data.pan = v || null; }
    if (has("upiId")) { const v = P.clean(b.upiId, 80); if (v && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v)) return res.status(400).json({ success: false, message: "UPI ID looks wrong (e.g. name@okaxis)" }); data.upiId = v || null; }
    if (has("bankAccountName")) data.bankAccountName = P.clean(b.bankAccountName, 80) || null;
    if (has("bankAccountNo")) { const v = String(b.bankAccountNo || "").replace(/\s/g, ""); if (v && !/^\d{9,18}$/.test(v)) return res.status(400).json({ success: false, message: "Account number should be 9–18 digits" }); data.bankAccountNo = v || null; }
    if (has("bankIfsc")) { const v = P.clean(b.bankIfsc, 11).toUpperCase(); if (v && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v)) return res.status(400).json({ success: false, message: "IFSC looks wrong (e.g. SBIN0001234)" }); data.bankIfsc = v || null; }
    const p = await prisma.partner.update({ where: { id: req.partner.id }, data });
    P.forget(p);
    if (data.payoutMode === "split" && !p.razorpayAccountId) {
      ownerAlert("Partner wants automatic split", `${p.brandName} chose automatic split payouts. Create their Razorpay Route linked account and add it in Admin → Partners. Until then their share goes in the weekly payout.`);
    }
    res.json({ success: true, partner: partnerView(p) });
  } catch (err) {
    console.error("partner update error:", err);
    res.status(500).json({ success: false, message: "Could not save. Please try again." });
  }
};

// PUT /api/v1/partner/domain { customDomain }  ("" removes it)
exports.setDomain = async (req, res) => {
  const d = P.normaliseDomain(req.body?.customDomain);
  if (d === undefined) return res.status(400).json({ success: false, message: "Enter a domain like test.yourchannel.com" });
  if (d) {
    const taken = await prisma.partner.findFirst({ where: { customDomain: d, NOT: { id: req.partner.id } } });
    if (taken) return res.status(409).json({ success: false, message: "That domain is already used by another portal." });
  }
  const p = await prisma.partner.update({ where: { id: req.partner.id }, data: { customDomain: d, domainVerifiedAt: null } });
  P.forget(p);
  res.json({ success: true, partner: partnerView(p) });
};

// POST /api/v1/partner/domain/verify — checks the CNAME, then asks the owner to add it on the host.
exports.verifyDomain = async (req, res) => {
  const p = req.partner;
  if (!p.customDomain) return res.status(400).json({ success: false, message: "Add a domain first." });
  const target = P.cfg.cnameTarget();
  let records = [];
  try { records = await dns.resolveCname(p.customDomain); } catch { /* no CNAME yet */ }
  const ok = target && records.map((r) => r.toLowerCase().replace(/\.$/, "")).includes(target);
  if (!ok) return res.status(400).json({ success: false, message: `We can't see the CNAME yet. Add a CNAME record for ${p.customDomain} pointing to ${target || "(not configured)"}. DNS can take up to an hour.` });
  const updated = await prisma.partner.update({ where: { id: p.id }, data: { domainVerifiedAt: new Date() } });
  P.forget(updated);
  ownerAlert("Partner domain ready", `${p.brandName}: CNAME for ${p.customDomain} is set. Add this custom domain to the YNeet backend service on Railway so its SSL certificate is issued.`);
  res.json({ success: true, partner: partnerView(updated), message: "Domain verified. It will be live with HTTPS within a few hours." });
};

// ───────── Dashboard ─────────
const activeWhere = (partnerId) => ({ user: { partnerId }, status: "active", endDate: { gt: new Date() }, plan: "PARTNER" });

// GET /api/v1/partner/summary
exports.summary = async (req, res) => {
  const pid = req.partner.id;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const in7 = new Date(Date.now() + 7 * P.DAY);
  const [active, students, newThisMonth, expiring, earnedMonth, bal, nextPayout] = await Promise.all([
    prisma.subscription.count({ where: activeWhere(pid) }),
    prisma.user.count({ where: { partnerId: pid } }),
    prisma.user.count({ where: { partnerId: pid, createdAt: { gte: monthStart } } }),
    prisma.subscription.count({ where: { ...activeWhere(pid), endDate: { gt: now, lte: in7 } } }),
    prisma.partnerLedger.aggregate({ where: { partnerId: pid, type: { in: ["partner_share", "refund", "adjustment"] }, createdAt: { gte: monthStart } }, _sum: { amount: true } }),
    P.balances(pid),
    prisma.partnerPayout.findFirst({ where: { partnerId: pid, status: "pending" }, orderBy: { createdAt: "asc" } }),
  ]);
  // Next Monday (IST) — when the weekly payout is prepared.
  const ist = new Date(Date.now() + 5.5 * 3600e3);
  const nextMonday = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + ((8 - ist.getUTCDay()) % 7 || 7)));
  res.json({
    success: true,
    summary: {
      activeLogins: active, students, newThisMonth, expiringIn7Days: expiring,
      earningsThisMonth: rupees(earnedMonth._sum.amount), unsettled: rupees(bal.unsettled), pendingPayout: rupees(bal.pendingPayout),
      paidOut: rupees(bal.paidOut), credits: bal.credits, nextPayoutDate: nextMonday.toISOString().slice(0, 10),
      oldestPendingPayout: nextPayout ? { amount: rupees(nextPayout.amount), periodEnd: nextPayout.periodEnd } : null,
      payoutMode: req.partner.payoutMode, monthlyPlatformFee: active * req.partner.platformFee,
    },
  });
};

// GET /api/v1/partner/students?q=&status=active|expired|blocked|all
exports.students = async (req, res) => {
  const pid = req.partner.id;
  const q = P.clean(req.query.q, 60);
  const where = { partnerId: pid };
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q.replace(/\D/g, "") || q } }];
  const status = req.query.status || "all";
  if (status === "blocked") where.blockedAt = { not: null };
  if (status === "active") where.subscription = { is: { status: "active", endDate: { gt: new Date() } } };
  if (status === "expired") where.NOT = { subscription: { is: { status: "active", endDate: { gt: new Date() } } } };
  const users = await prisma.user.findMany({
    where, orderBy: { createdAt: "desc" }, take: 500,
    select: { id: true, name: true, phone: true, createdAt: true, blockedAt: true, profile: { select: { class: true, examYear: true } }, subscription: { select: { plan: true, status: true, endDate: true } }, streak: { select: { lastActive: true } } },
  });
  const ids = users.map((u) => u.id);
  const [att, devices] = await Promise.all([
    ids.length ? prisma.attempt.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: "submitted" }, _count: { _all: true }, _avg: { accuracy: true }, _max: { submittedAt: true } }) : [],
    ids.length ? prisma.partnerDevice.groupBy({ by: ["userId"], where: { userId: { in: ids }, lastSeen: { gte: new Date(Date.now() - 7 * P.DAY) } }, _count: { _all: true } }) : [],
  ]);
  const a = new Map(att.map((r) => [r.userId, r]));
  const d = new Map(devices.map((r) => [r.userId, r._count._all]));
  res.json({
    success: true,
    students: users.map((u) => ({
      id: u.id, name: u.name, phone: u.phone, class: u.profile?.class, examYear: u.profile?.examYear, joinedAt: u.createdAt,
      blocked: !!u.blockedAt, active: P.isActive(u.subscription), plan: u.subscription?.plan, endDate: u.subscription?.endDate,
      lastActive: u.streak?.lastActive || null, tests: a.get(u.id)?._count._all || 0,
      avgAccuracy: a.get(u.id)?._avg.accuracy != null ? Math.round(a.get(u.id)._avg.accuracy) : null,
      lastTestAt: a.get(u.id)?._max.submittedAt || null, devices7d: d.get(u.id) || 0,
    })),
  });
};

const genPassword = () => String(crypto.randomInt(100000, 1000000));
// The partner's free trial, for a student who has never had a plan.
const trialData = (partner) => {
  const now = new Date();
  return { plan: "PARTNER_TRIAL", status: "active", amount: 0, startDate: now, endDate: new Date(now.getTime() + partner.trialDays * P.DAY) };
};

async function createStudent(partner, row, { trial = true } = {}) {
  const name = P.clean(row.name, 80);
  const phone = P.phone10(row.phone);
  if (name.length < 2 || !phone) return { ok: false, message: `Row "${row.name || ""} ${row.phone || ""}": needs a name and a valid 10-digit mobile` };
  if (await prisma.user.findFirst({ where: { partnerId: partner.id, phone } })) return { ok: false, message: `${phone} is already a student` };
  const id = `pt_${crypto.randomBytes(10).toString("hex")}`;
  const password = String(row.password || "").length >= 6 ? String(row.password) : genPassword();
  const classLevel = CLASSES.includes(row.classLevel || row.class) ? (row.classLevel || row.class) : "12th";
  await prisma.user.create({
    data: {
      id, name, phone, email: `${id}@partner.invalid`, isVerified: true, partnerId: partner.id,
      passwordHash: await bcrypt.hash(password, 10),
      profile: { create: { class: classLevel, examYear: new Date().getFullYear() + 1, phone, weakSubjects: [], strongSubjects: [] } },
      subscription: { create: { plan: "NONE", status: "inactive" } }, // free trial starts at first login
      streak: { create: {} }, xp: { create: {} },
    },
  });
  return { ok: true, id, name, phone, password, trial: trial && partner.trialDays > 0 };
}

const ownStudent = async (req, res) => {
  const u = await prisma.user.findFirst({ where: { id: req.params.id, partnerId: req.partner.id }, include: { subscription: true } });
  if (!u) res.status(404).json({ success: false, message: "Student not found" });
  return u;
};

// POST /api/v1/partner/students { name, phone, password?, classLevel, months? }
exports.addStudent = async (req, res) => {
  try {
    const months = parseInt(req.body?.months, 10) || 0;
    // Activating with credits now: no trial on top.
    const r = await createStudent(req.partner, req.body || {}, { trial: months <= 0 });
    if (!r.ok) return res.status(400).json({ success: false, message: r.message });
    let activation = null;
    if (months > 0) activation = await P.useCredits(req.partner.id, r.id, Math.min(12, months));
    res.status(201).json({ success: true, student: { id: r.id, name: r.name, phone: r.phone }, password: r.password, activation, trialDays: r.trial ? req.partner.trialDays : 0 });
  } catch (err) {
    console.error("partner addStudent error:", err);
    res.status(500).json({ success: false, message: "Could not add the student." });
  }
};

// POST /api/v1/partner/students/bulk { rows: [{ name, phone, class, password }] }  (max 500)
exports.bulkAdd = async (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 500) : [];
  if (!rows.length) return res.status(400).json({ success: false, message: "No rows found. Use columns: name, phone, class" });
  const added = [], errors = [];
  for (const row of rows) {
    try {
      const r = await createStudent(req.partner, row);
      if (r.ok) added.push({ name: r.name, phone: r.phone, password: r.password }); else errors.push(r.message);
    } catch (e) { errors.push(`${row.phone || ""}: ${e.message}`); }
  }
  res.json({ success: true, added, errors });
};

// POST /api/v1/partner/students/:id/activate { months } — uses prepaid credits
exports.activate = async (req, res) => {
  const u = await ownStudent(req, res); if (!u) return;
  const months = Math.min(12, Math.max(1, parseInt(req.body?.months, 10) || 1));
  const r = await P.useCredits(req.partner.id, u.id, months);
  if (!r.ok) return res.status(400).json({ success: false, message: r.message });
  res.json({ success: true, endDate: r.subscription.endDate, creditsLeft: r.creditsLeft });
};

// POST /api/v1/partner/students/:id/trial — the partner's free trial, once, for a student who never had a plan
exports.giveTrial = async (req, res) => {
  const u = await ownStudent(req, res); if (!u) return;
  if (!(req.partner.trialDays > 0)) return res.status(400).json({ success: false, message: "Set free-trial days in Branding & settings first." });
  if (u.subscription && u.subscription.plan !== "NONE") return res.status(400).json({ success: false, message: "This student has already had a trial or a paid plan." });
  const data = trialData(req.partner);
  const sub = u.subscription
    ? await prisma.subscription.update({ where: { userId: u.id }, data })
    : await prisma.subscription.create({ data: { userId: u.id, ...data } });
  res.json({ success: true, endDate: sub.endDate });
};

// POST /api/v1/partner/students/:id/block  { blocked: true|false }
exports.block = async (req, res) => {
  const u = await ownStudent(req, res); if (!u) return;
  const blocked = req.body?.blocked !== false;
  await prisma.user.update({ where: { id: u.id }, data: { blockedAt: blocked ? new Date() : null, ...(blocked ? { sessionId: crypto.randomBytes(12).toString("hex") } : {}) } });
  res.json({ success: true, blocked });
};

// POST /api/v1/partner/students/:id/reset-password { password? } — also logs out every device
exports.resetStudentPassword = async (req, res) => {
  const u = await ownStudent(req, res); if (!u) return;
  const password = String(req.body?.password || "").length >= 6 ? String(req.body.password) : genPassword();
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, 10), sessionId: crypto.randomBytes(12).toString("hex") } });
  res.json({ success: true, password });
};

// POST /api/v1/partner/students/:id/reset-device — lets the student log in on a new phone (logs out the old one)
exports.resetStudentDevice = async (req, res) => {
  const u = await ownStudent(req, res); if (!u) return;
  await prisma.$transaction([
    prisma.partnerDevice.deleteMany({ where: { userId: u.id } }),
    prisma.user.update({ where: { id: u.id }, data: { sessionId: crypto.randomBytes(12).toString("hex") } }),
  ]);
  res.json({ success: true });
};

// GET /api/v1/partner/students/:id/results
exports.studentResults = async (req, res) => {
  const u = await ownStudent(req, res); if (!u) return;
  const attempts = await prisma.attempt.findMany({
    where: { userId: u.id, status: "submitted" }, orderBy: { submittedAt: "desc" }, take: 100,
    select: { id: true, score: true, totalMarks: true, accuracy: true, timeTaken: true, physicsScore: true, chemScore: true, bioScore: true, submittedAt: true, mockTest: { select: { title: true, type: true, subject: true } } },
  });
  res.json({ success: true, student: { id: u.id, name: u.name, phone: u.phone }, attempts });
};

// GET /api/v1/partner/results — rank list and weak subjects across the partner's students
exports.results = async (req, res) => {
  const pid = req.partner.id;
  const since = new Date(Date.now() - 60 * P.DAY);
  const attempts = await prisma.attempt.findMany({
    where: { status: "submitted", submittedAt: { gte: since }, user: { partnerId: pid } },
    select: { userId: true, score: true, totalMarks: true, accuracy: true, physicsScore: true, chemScore: true, bioScore: true, submittedAt: true },
    take: 20000,
  });
  const users = await prisma.user.findMany({ where: { partnerId: pid }, select: { id: true, name: true, phone: true } });
  const by = new Map(users.map((u) => [u.id, { ...u, tests: 0, accSum: 0, full: [], phy: 0, che: 0, bio: 0, nFull: 0 }]));
  for (const a of attempts) {
    const s = by.get(a.userId); if (!s) continue;
    s.tests++; s.accSum += a.accuracy || 0;
    if ((a.totalMarks || 0) >= 600) { s.full.push(a.score); s.nFull++; s.phy += a.physicsScore / 180; s.che += a.chemScore / 180; s.bio += a.bioScore / 360; }
  }
  const rows = [...by.values()].filter((s) => s.tests > 0).map((s) => {
    const subj = s.nFull ? { Physics: s.phy / s.nFull, Chemistry: s.che / s.nFull, Biology: s.bio / s.nFull } : null;
    const weakest = subj ? Object.entries(subj).sort((x, y) => x[1] - y[1])[0][0] : null;
    return {
      id: s.id, name: s.name, phone: s.phone, tests: s.tests, avgAccuracy: Math.round(s.accSum / s.tests),
      fullMocks: s.nFull, bestMockScore: s.full.length ? Math.max(...s.full) : null,
      avgMockScore: s.full.length ? Math.round(s.full.reduce((x, y) => x + y, 0) / s.full.length) : null, weakestSubject: weakest,
    };
  }).sort((x, y) => (y.avgMockScore ?? -1) - (x.avgMockScore ?? -1) || y.avgAccuracy - x.avgAccuracy);
  const weakCount = rows.reduce((m, r) => (r.weakestSubject ? (m[r.weakestSubject] = (m[r.weakestSubject] || 0) + 1, m) : m), {});
  res.json({ success: true, periodDays: 60, rankList: rows, weakSubjects: weakCount, testsTaken: attempts.length });
};

// GET /api/v1/partner/earnings — payments, newest first
exports.earnings = async (req, res) => {
  const pays = await prisma.partnerPayment.findMany({ where: { partnerId: req.partner.id, status: { in: ["paid", "refunded"] } }, orderBy: { paidAt: "desc" }, take: 500 });
  const ids = [...new Set(pays.map((p) => p.userId).filter(Boolean))];
  const users = ids.length ? await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, phone: true } }) : [];
  const u = new Map(users.map((x) => [x.id, x]));
  res.json({
    success: true,
    payments: pays.map((p) => ({
      id: p.id, kind: p.kind, months: p.months, paidAt: p.paidAt, status: p.status, payoutMode: p.payoutMode, transferStatus: p.transferStatus,
      student: p.userId ? u.get(p.userId) || null : null,
      amount: rupees(p.amount), platformFee: rupees(p.platformFee), gatewayFee: rupees(p.gatewayFee), partnerShare: rupees(p.partnerShare),
    })),
  });
};

// GET /api/v1/partner/payouts
exports.payouts = async (req, res) => {
  const payouts = await prisma.partnerPayout.findMany({ where: { partnerId: req.partner.id }, orderBy: { createdAt: "desc" }, take: 200 });
  res.json({ success: true, payouts: payouts.map((p) => ({ ...p, amount: rupees(p.amount) })) });
};

// GET /api/v1/partner/flags — logins used on more than 3 devices this week
exports.flags = async (req, res) => {
  const [flags, duplicates] = await Promise.all([P.sharingFlags(req.partner.id), P.duplicateAccounts(req.partner.id).catch(() => [])]);
  res.json({ success: true, flags, duplicates: duplicates.map((g) => g.map(({ partnerId, ...u }) => u)) });
};

// POST /api/v1/partner/credits/checkout { logins }
exports.creditsCheckout = async (req, res) => {
  try {
    const logins = Math.min(1000, Math.max(5, parseInt(req.body?.logins, 10) || 0));
    const split = P.creditSplit(req.partner, logins);
    const order = await P.rzp().orders.create({ amount: split.amount, currency: "INR", receipt: `pc_${Date.now()}`, notes: { portal: "1", partnerId: req.partner.id, credits: String(logins) } });
    payLog("order_created", { via: "partner_credits", partner: req.partner.id, logins, amount: `${(split.amount / 100).toFixed(2)}INR`, order: order.id });
    await prisma.partnerPayment.create({ data: { partnerId: req.partner.id, kind: "credits", months: logins, payoutMode: req.partner.payoutMode, amount: split.amount, platformFee: split.platformFee, razorpayOrderId: order.id } });
    res.json({ success: true, orderId: order.id, amount: split.amount, currency: "INR", keyId: process.env.RAZORPAY_KEY_ID, logins, name: P.cfg.platformName(), prefill: { name: req.partner.name, email: req.partner.email, contact: req.partner.phone } });
  } catch (err) {
    payError("order_failed", { via: "partner_credits", partner: req.partner?.id, reason: err?.error?.description || err.message });
    console.error("credits checkout error:", err.error || err);
    res.status(500).json({ success: false, message: "Could not start the payment." });
  }
};

// POST /api/v1/partner/credits/verify
exports.creditsVerify = async (req, res) => {
  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = req.body || {};
  if (!P.verifySignature(o, p, s)) {
    payError("verify_bad_signature", { via: "partner_credits", partner: req.partner.id, order: o, payment: p });
    return res.status(400).json({ success: false, message: "Payment could not be verified." });
  }
  const pay = await prisma.partnerPayment.findUnique({ where: { razorpayOrderId: o } });
  if (!pay || pay.partnerId !== req.partner.id || pay.kind !== "credits") {
    payError("verify_order_mismatch", { via: "partner_credits", partner: req.partner.id, order: o, payment: p });
    return res.status(400).json({ success: false, message: "Order mismatch" });
  }
  const r = await P.applyPaidOrder(o, p, "credits_verify");
  if (!r.ok) return res.status(400).json({ success: false, message: r.message });
  res.json({ success: true, credits: (await P.balances(req.partner.id)).credits });
};
