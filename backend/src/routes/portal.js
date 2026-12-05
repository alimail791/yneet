const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { protect } = require("../middleware/auth");
const { requirePortalPartner } = require("../utils/partners");
const c = require("../controllers/portalController");

// Student side of a white-label partner portal. The partner comes from the
// request's host (or X-Portal-Host / X-Portal-Slug in development).
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { success: false, message: "Too many attempts. Try again in 15 minutes." } });

router.use(requirePortalPartner);
router.get("/brand", c.brand);
router.post("/register", authLimiter, c.register);
router.post("/login", authLimiter, c.login);
router.post("/checkout", protect, c.ownStudent, c.checkout);
router.post("/verify", protect, c.ownStudent, c.verify);

module.exports = router;
