const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const c = require("../controllers/partnerController");

// White-label partner console — own email + password login (not student SSO).
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { success: false, message: "Too many attempts. Try again in 15 minutes." } });
router.post("/apply", authLimiter, c.apply);
router.post("/login", authLimiter, c.login);
router.post("/forgot-password", authLimiter, c.forgotPassword);
router.post("/reset-password", authLimiter, c.resetPassword);

router.use(c.partnerAuth);
router.get("/me", c.me);
router.put("/me", c.updateMe);
router.post("/change-password", c.changePassword);
router.put("/domain", c.setDomain);
router.post("/domain/verify", c.verifyDomain);

router.use(c.approved);
router.get("/summary", c.summary);
router.get("/students", c.students);
router.post("/students", c.addStudent);
router.post("/students/bulk", c.bulkAdd);
router.post("/students/:id/activate", c.activate);
router.post("/students/:id/trial", c.giveTrial);
router.post("/students/:id/block", c.block);
router.post("/students/:id/reset-password", c.resetStudentPassword);
router.post("/students/:id/reset-device", c.resetStudentDevice);
router.get("/students/:id/results", c.studentResults);
router.get("/results", c.results);
router.get("/earnings", c.earnings);
router.get("/payouts", c.payouts);
router.get("/flags", c.flags);
router.post("/credits/checkout", c.creditsCheckout);
router.post("/credits/verify", c.creditsVerify);

module.exports = router;
