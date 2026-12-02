// Public "add your parent's WhatsApp" page API (app.yneet.in/add-parent/<token>) —
// no login. The link goes to existing students by email/WhatsApp (Raise Academy's
// utils/parentAsk.js) so they can add a parent's number in one tap. The number is
// stored in Raise Academy, exactly like Profile → Parent updates.
const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { userIdFromToken } = require("../utils/parentPay");
const { parentPhone } = require("../utils/accountTools");

async function studentFor(req, res) {
  const userId = userIdFromToken(req.params.token, "add-parent");
  const user = userId && (await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true } }));
  if (!user) { res.status(404).json({ success: false, message: "This link is not valid." }); return null; }
  return user;
}

// GET /api/v1/add-parent/:token
router.get("/:token", async (req, res) => {
  try {
    const user = await studentFor(req, res);
    if (!user) return;
    const saved = await parentPhone(user.id).catch(() => null);
    res.json({ success: true, firstName: (user.name || "").split(" ")[0] || user.name, saved: saved ? `******${String(saved).slice(-4)}` : null });
  } catch (err) { res.status(500).json({ success: false, message: "Could not load this page. Please try again." }); }
});

// POST /api/v1/add-parent/:token { parentPhone }
router.post("/:token", async (req, res) => {
  try {
    const user = await studentFor(req, res);
    if (!user) return;
    const d = String(req.body?.parentPhone || "").replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(d)) return res.status(400).json({ success: false, message: "Enter a 10-digit Indian WhatsApp number." });
    const saved = await parentPhone(user.id, d);
    console.log(`Add-parent link: parent WhatsApp saved for ${user.id}`);
    res.json({ success: true, saved: saved ? `******${String(saved).slice(-4)}` : null });
  } catch (err) { res.status(err.status || 500).json({ success: false, message: err.message || "Could not save. Please try again." }); }
});

module.exports = router;
