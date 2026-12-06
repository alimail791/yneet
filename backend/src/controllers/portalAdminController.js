// Owner admin for the white-label platform, on the partner host
// (partners.<PORTAL_BASE_DOMAIN>/admin). Username + password, change password,
// forgot password by a code sent to the admin's email (and WhatsApp when the
// owner-alert webhook is set). Manages the same partner data as YNeet's
// Admin → Partners page, without needing a YNeet / Raise Academy login.
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { prisma, clean, cfg } = require("../utils/partners");

const SECRET = () => process.env.PORTAL_ADMIN_JWT_SECRET || `${process.env.JWT_SECRET}::portal-admin`;
const sign = (a) => jwt.sign({ aid: a.id, typ: "portal_admin", v: a.passwordHash.slice(-10) }, SECRET(), { expiresIn: "7d" });
const view = (a) => ({ id: a.id, username: a.username, email: a.email, lastLoginAt: a.lastLoginAt });
const hashCode = (c) => crypto.createHash("sha256").update(String(c)).digest("hex");
const strong = (p) => typeof p === "string" && p.length >= 8;
const userOf = (v) => clean(v, 40).toLowerCase();

// The first admin comes from env, so there is never an open sign-up page.
async function bootstrap(username, password) {
  if (await prisma.portalAdmin.count()) return null;
  const u = userOf(process.env.PORTAL_ADMIN_USERNAME);
  const p = process.env.PORTAL_ADMIN_PASSWORD;
  if (!u || !p || username !== u || password !== p) return null;
  return prisma.portalAdmin.create({ data: { username: u, email: process.env.ADMIN_ALERT_EMAIL || null, passwordHash: await bcrypt.hash(p, 10) } });
}

exports.auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const d = jwt.verify(token || "", SECRET());
    if (d.typ !== "portal_admin") throw new Error("wrong token");
    const a = await prisma.portalAdmin.findUnique({ where: { id: d.aid } });
    // A password change signs out every other session.
    if (!a || a.passwordHash.slice(-10) !== d.v) throw new Error("stale");
    req.portalAdmin = a;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Please log in" });
  }
};

// POST /api/v1/portal-admin/login { username, password }
exports.login = async (req, res) => {
  const username = userOf(req.body?.username);
  const password = String(req.body?.password || "");
  let a = username && await prisma.portalAdmin.findUnique({ where: { username } });
  if (!a) a = await bootstrap(username, password);
  else if (!(await bcrypt.compare(password, a.passwordHash))) a = null;
  if (!a) return res.status(401).json({ success: false, message: "Wrong username or password." });
  a = await prisma.portalAdmin.update({ where: { id: a.id }, data: { lastLoginAt: new Date() } });
  res.json({ success: true, token: sign(a), admin: view(a), platformName: cfg.platformName() });
};

// GET /api/v1/portal-admin/me
exports.me = (req, res) => res.json({ success: true, admin: view(req.portalAdmin), platformName: cfg.platformName() });

// PUT /api/v1/portal-admin/me { username?, email? }
exports.updateMe = async (req, res) => {
  const data = {};
  if (req.body?.username !== undefined) {
    const u = userOf(req.body.username);
    if (!/^[a-z0-9._-]{3,40}$/.test(u)) return res.status(400).json({ success: false, message: "Username: 3–40 letters, digits, dot, dash or underscore" });
    if (await prisma.portalAdmin.findFirst({ where: { username: u, NOT: { id: req.portalAdmin.id } } })) return res.status(409).json({ success: false, message: "Username taken" });
    data.username = u;
  }
  if (req.body?.email !== undefined) {
    const e = clean(req.body.email, 120).toLowerCase();
    if (e && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return res.status(400).json({ success: false, message: "Enter a valid email" });
    data.email = e || null;
  }
  const a = await prisma.portalAdmin.update({ where: { id: req.portalAdmin.id }, data });
  res.json({ success: true, admin: view(a) });
};

// POST /api/v1/portal-admin/change-password { current, password }
exports.changePassword = async (req, res) => {
  const { current, password } = req.body || {};
  if (!(await bcrypt.compare(String(current || ""), req.portalAdmin.passwordHash))) return res.status(400).json({ success: false, message: "Current password is wrong." });
  if (!strong(password)) return res.status(400).json({ success: false, message: "New password must be at least 8 characters." });
  const a = await prisma.portalAdmin.update({ where: { id: req.portalAdmin.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  res.json({ success: true, token: sign(a) });
};

// POST /api/v1/portal-admin/forgot-password { username }
exports.forgotPassword = async (req, res) => {
  const a = await prisma.portalAdmin.findUnique({ where: { username: userOf(req.body?.username) } });
  if (a) {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    await prisma.portalAdmin.update({ where: { id: a.id }, data: { codeHash: hashCode(code), codeExpires: new Date(Date.now() + 15 * 60e3), codeTries: 0 } });
    const name = cfg.platformName();
    const text = `${code} is your ${name} admin password reset code. It works for 15 minutes.`;
    const { ownerAlert } = require("../utils/ownerAlert");
    const to = a.email || process.env.ADMIN_ALERT_EMAIL || "alimail791@gmail.com";
    // Email to the admin's own address; WhatsApp to the owner number when the webhook is set.
    const { Resend } = require("resend");
    if (process.env.RESEND_API_KEY) {
      new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.PORTAL_FROM_EMAIL || process.env.RESEND_FROM_EMAIL || "YNeet <noreply@yneet.in>", to, subject: `${code} — ${name} admin reset code`, text })
        .catch((e) => console.error("portal admin reset email failed:", e.message));
    }
    if (process.env.OWNER_WA_WEBHOOK_URL) ownerAlert(`${name} admin`, text);
  }
  res.json({ success: true, message: "If that username exists, a 6-digit code was sent to the admin email." });
};

// POST /api/v1/portal-admin/reset-password { username, code, password }
exports.resetPassword = async (req, res) => {
  const a = await prisma.portalAdmin.findUnique({ where: { username: userOf(req.body?.username) } });
  if (!a?.codeHash || new Date(a.codeExpires) < new Date()) return res.status(400).json({ success: false, message: "The code has expired. Ask for a new one." });
  if (a.codeTries >= 5) return res.status(400).json({ success: false, message: "Too many wrong tries. Ask for a new code." });
  if (hashCode(String(req.body?.code || "").trim()) !== a.codeHash) {
    await prisma.portalAdmin.update({ where: { id: a.id }, data: { codeTries: { increment: 1 } } });
    return res.status(400).json({ success: false, message: "That code is not right." });
  }
  if (!strong(req.body?.password)) return res.status(400).json({ success: false, message: "New password must be at least 8 characters." });
  const u = await prisma.portalAdmin.update({ where: { id: a.id }, data: { passwordHash: await bcrypt.hash(req.body.password, 10), codeHash: null, codeExpires: null, codeTries: 0, lastLoginAt: new Date() } });
  res.json({ success: true, token: sign(u), admin: view(u) });
};
