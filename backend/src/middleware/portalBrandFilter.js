// Safety net for white-label portals: any API reply to a portal student has
// "YNeet" / "Raise Academy" replaced with the partner's brand name, and
// yneet.in links removed — covering messages written for YNeet students
// (errors, AI mentor replies, badges, etc.) without touching every controller.
const { prisma } = require("../utils/partners");

const names = new Map(); // partnerId → { at, name }
async function brandName(partnerId) {
  const hit = names.get(partnerId);
  if (hit && Date.now() - hit.at < 60e3) return hit.name;
  const p = await prisma.partner.findUnique({ where: { id: partnerId }, select: { brandName: true } });
  const name = p?.brandName || "your portal";
  names.set(partnerId, { at: Date.now(), name });
  return name;
}

const URL_RE = /\b(?:https?:\/\/)?(?:[\w-]+\.)*(?:yneet|raiseacademy)\.in\b[^\s"'<>)]*/gi;
function scrub(v, brand, depth = 0) {
  if (typeof v === "string") {
    if (!/yneet|raise\s*academy/i.test(v)) return v;
    return v.replace(URL_RE, "").replace(/\bYNeet\b/g, brand).replace(/\byneet\b/gi, brand).replace(/Raise\s*Academy/gi, brand);
  }
  if (depth > 10 || v === null || typeof v !== "object" || v instanceof Date || Buffer.isBuffer(v)) return v;
  if (Array.isArray(v)) return v.map((x) => scrub(x, brand, depth + 1));
  const out = {};
  for (const [k, x] of Object.entries(v)) out[k] = k === "email" || k === "id" || k.endsWith("Id") ? x : scrub(x, brand, depth + 1);
  return out;
}

module.exports = function portalBrandFilter(req, res, next) {
  const json = res.json.bind(res);
  res.json = (body) => {
    const pid = req.user?.partnerId;
    if (!pid) return json(body);
    brandName(pid).then((brand) => json(scrub(body, brand))).catch(() => json(body));
    return res;
  };
  next();
};
