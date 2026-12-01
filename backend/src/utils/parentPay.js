// "Ask parent to pay": a personal payment link for one student that a parent can
// open without logging in (app.yneet.in/pay/<token>). The token is the student's
// id plus a short HMAC, so it can't be guessed or changed to another student.
// Paying through it activates the same MONTHLY plan as the student's own checkout.
const crypto = require("crypto");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { tierFor } = require("./pricing");

const DAY_MS = 24 * 60 * 60 * 1000;
const secret = () => process.env.PARENT_PAY_SECRET || `${process.env.JWT_SECRET}::parent-pay`;
const sig = (userId) => crypto.createHmac("sha256", secret()).update(String(userId)).digest("base64url").slice(0, 16);

const payToken = (userId) => `${userId}.${sig(userId)}`;
function userIdFromToken(token) {
  const t = String(token || "");
  const i = t.lastIndexOf(".");
  if (i < 1) return null;
  const userId = t.slice(0, i), s = t.slice(i + 1);
  const want = sig(userId);
  if (s.length !== want.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want))) return null;
  return userId;
}
const appBase = () => (process.env.FRONTEND_URL || "https://app.yneet.in").replace(/\/$/, "");
const payUrl = (userId) => `${appBase()}/pay/${payToken(userId)}`;

const planOf = (sub, classLevel) => {
  const now = new Date();
  const active = !!(sub?.status === "active" && sub?.endDate && new Date(sub.endDate) > now);
  return {
    free: !!tierFor(classLevel).free,
    active,
    trial: active && String(sub?.plan || "").startsWith("TRIAL"),
    endDate: sub?.endDate || null,
    daysLeft: active ? Math.ceil((new Date(sub.endDate) - now) / DAY_MS) : 0,
  };
};

// Last time the student did anything that counts as study (test, quiz, practice).
async function lastActiveAt(userId) {
  const [a, q, p] = await Promise.all([
    prisma.attempt.findFirst({ where: { userId, status: "submitted" }, orderBy: { submittedAt: "desc" }, select: { submittedAt: true } }),
    prisma.quizResult.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    prisma.practiceStat.findFirst({ where: { userId }, orderBy: { solvedAt: "desc" }, select: { solvedAt: true } }),
  ]);
  const ts = [a?.submittedAt, q?.createdAt, p?.solvedAt].filter(Boolean).map((d) => new Date(d).getTime());
  return ts.length ? new Date(Math.max(...ts)) : null;
}

// Short status used by Raise Academy's parent WhatsApp jobs (inactivity alert,
// plan-ending reminder). null if the student has never opened YNeet.
async function parentStatus(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { profile: true, subscription: true } });
  if (!user) return null;
  const last = await lastActiveAt(userId);
  return {
    firstName: (user.name || "").split(" ")[0] || user.name,
    name: user.name,
    joinedAt: user.createdAt,
    lastActiveAt: last,
    inactiveDays: Math.floor((Date.now() - new Date(last || user.createdAt).getTime()) / DAY_MS),
    plan: planOf(user.subscription, user.profile?.class),
    payUrl: payUrl(userId),
  };
}

module.exports = { payToken, userIdFromToken, payUrl, planOf, lastActiveAt, parentStatus };
