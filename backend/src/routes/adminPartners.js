const router = require("express").Router();
const c = require("../controllers/adminPartnerController");

// Mounted inside routes/admin.js, so protect + requireAdmin already ran.
router.get("/", c.list);
router.get("/summary", c.summary);
router.get("/flags", c.flags);
router.get("/payouts", c.payouts);
router.post("/payouts/run", c.runPayouts);
router.post("/payouts/:id/paid", c.markPaid);
router.post("/payments/:id/refund", c.refund);
router.get("/:id/payments", c.payments);
router.post("/:id/impersonate", c.impersonate);
router.put("/:id", c.update);

module.exports = router;
