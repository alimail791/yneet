const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../controllers/portalAdminController");

// Owner admin on the white-label partner host (own username + password).
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15, message: { success: false, message: "Too many attempts. Try again in 15 minutes." } });
router.post("/login", limiter, c.login);
router.post("/forgot-password", limiter, c.forgotPassword);
router.post("/reset-password", limiter, c.resetPassword);

router.use(c.auth);
router.get("/me", c.me);
router.put("/me", c.updateMe);
router.post("/change-password", c.changePassword);
// Same partner management as YNeet's Admin → Partners.
router.use("/partners", require("./adminPartners"));

module.exports = router;
