const router = require("express").Router();
const { protect, requireAdmin } = require("../middleware/auth");
const c = require("../controllers/adminController");
const { generateContent, extractQuestionsFromImage } = require("../controllers/aiController");
const { getContentCoverage } = require("../controllers/contentCoverageController");
const ct = require("../controllers/chapterTestController");
const sh = require("../controllers/shortsController");
const { getPoolStats, buildMockTest, startBulkBuild, getBulkStatus, getOldBulkBatch, deleteOldBulkBatch, importSchoolQuestions } = require("../controllers/mockBuilderController");

router.use(protect);
router.use(requireAdmin);

router.post("/ai/generate", generateContent);
router.post("/ai/extract-questions", extractQuestionsFromImage);

router.get("/content-coverage", getContentCoverage);
router.get("/mock-builder/pool-stats", getPoolStats);
router.post("/mock-builder/build", buildMockTest);
router.post("/mock-builder/bulk-build", startBulkBuild);
router.get("/mock-builder/bulk-status", getBulkStatus);
router.get("/mock-builder/old-batch", getOldBulkBatch);
router.post("/mock-builder/old-batch/delete", deleteOldBulkBatch);
router.post("/mock-builder/school-questions/import", importSchoolQuestions);
router.get("/mock-builder/chapter-tests/preview", ct.previewChapterTests);
router.post("/mock-builder/chapter-tests/build", ct.startChapterBuild);
router.get("/mock-builder/chapter-tests/status", ct.getChapterBuildStatus);
router.post("/mock-builder/chapter-tests/delete", ct.deleteChapterTests);

router.get("/summary", c.getSummary);
// Growth screen: activation, return, tests/week, invites & challenges, All-India takers.
router.get("/growth", async (req, res) => {
  try { res.json({ success: true, ...(await require("../utils/growth").metrics()) }); }
  catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// Concept Map Monday + Brain Teaser Wednesday: AI drafts, approve, schedule.
router.use("/weekly", require("./adminWeekly"));
router.use("/partners", require("./adminPartners"));
// Ask YNeet: the teacher's doubt queue.
router.use("/doubts", require("./adminDoubts"));

// Institute pack follow-up emails to schools / coaching centres (utils/instituteDrip.js).
{
  const drip = () => require("../utils/instituteDrip");
  const wrap = (fn) => async (req, res) => {
    try { await fn(req, res); } catch (err) { res.status(500).json({ success: false, message: err.message }); }
  };
  router.get("/institute-drip", wrap(async (req, res) => {
    await drip().rememberOrigin(req);
    const [stats, leads] = await Promise.all([drip().stats(), drip().recentLeads(req.query.q)]);
    res.json({ success: true, ...stats, recent: leads });
  }));
  router.post("/institute-drip/toggle", wrap(async (req, res) => {
    await drip().setEnabled(!!req.body.on);
    res.json({ success: true, enabled: !!req.body.on });
  }));
  router.post("/institute-drip/test", wrap(async (req, res) => {
    const to = String(req.body.to || req.user.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return res.status(400).json({ success: false, message: "Enter a valid email" });
    await drip().sendTest(to);
    res.json({ success: true, to });
  }));
  router.post("/institute-drip/import", wrap(async (req, res) => {
    res.json({ success: true, ...(await drip().importCsv(req.body.csv, req.body.kind)) });
  }));
  router.post("/institute-drip/lead-status", wrap(async (req, res) => {
    const n = await drip().setLeadStatus(req.body.email, req.body.status, req.body.note);
    if (!n) return res.status(404).json({ success: false, message: "No such lead (or they unsubscribed)" });
    res.json({ success: true });
  }));
}

// Push notifications: how many devices have them on, and a manual broadcast.
router.get("/push/stats", async (req, res) => {
  try { res.json({ success: true, enabled: require("../utils/push").enabled, ...(await require("../utils/push").countSubscriptions()) }); }
  catch (err) { res.status(500).json({ success: false, message: err.message }); }
});
router.post("/push/broadcast", async (req, res) => {
  try {
    const push = require("../utils/push");
    const title = String(req.body.title || "").trim().slice(0, 80);
    const body = String(req.body.body || "").trim().slice(0, 200);
    let url = String(req.body.url || "/").trim();
    if (!title || !body) return res.status(400).json({ success: false, message: "Title and message are required" });
    if (!url.startsWith("/")) url = "/";
    const rows = req.body.testOnly ? await push.subscriptionsForUser(req.user.id) : await push.allSubscriptions();
    res.json({ success: true, ...(await push.sendTo(rows, { title, body, url, tag: "broadcast" })) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get("/users", c.listUsers);
router.get("/users/:id", c.getUserDetail);
router.put("/users/:id/subscription", c.updateUserSubscription);
router.put("/users/:id/role", c.updateUserRole);
router.delete("/users/:id", c.deleteUser);
router.post("/users/bulk-delete", c.bulkDeleteUsers);
router.put("/users/:id/class", c.updateUserClass);

router.get("/mocktests", c.listMockTests);
router.post("/mocktests", c.createMockTest);
router.put("/mocktests/:id", c.updateMockTest);
router.delete("/mocktests/:id", c.deleteMockTest);

router.get("/questions", c.listQuestions);
router.post("/questions", c.createQuestion);
router.post("/questions/bulk", c.bulkCreateQuestions);
router.get("/questions/fix-data", c.getDataFixPreview);
router.post("/questions/fix-data", c.applyDataFix);
router.get("/questions/near-duplicate-pyqs", c.getNearDuplicatePyqs);
router.post("/questions/near-duplicate-pyqs/remove", c.removeNearDuplicatePyqs);
router.get("/questions/pyq-audit", c.getPyqAudit);
router.get("/questions/pyq-audit.csv", c.exportPyqAuditCsv);
router.post("/questions/pyq-audit/remove-duplicates", c.removePyqLooseDuplicates);
router.get("/questions/stats", c.getQuestionStats);
router.get("/questions/export.csv", c.exportQuestionsCsv);
router.get("/questions/duplicates", c.getDuplicateQuestions);
router.post("/questions/duplicates/remove", c.removeDuplicateQuestions);
router.put("/questions/:id", c.updateQuestion);
router.delete("/questions/:id", c.deleteQuestion);

router.get("/flashcards", c.listFlashcards);
router.post("/flashcards", c.createFlashcard);
router.put("/flashcards/:id", c.updateFlashcard);
router.delete("/flashcards/:id", c.deleteFlashcard);

// Shorts — fixed paths before "/shorts/:id"
router.get("/shorts/suggest-questions", sh.suggestQuestions);
router.get("/shorts/creators", sh.creatorReport);
router.post("/shorts/:id/review", sh.adminReview);
router.get("/shorts", sh.adminList);
router.post("/shorts", sh.adminCreate);
router.put("/shorts/:id", sh.adminUpdate);
router.delete("/shorts/:id", sh.adminDelete);

// Creators and their weekly payouts
const ac = require("../controllers/adminCreatorController");
router.get("/creators", ac.listCreators);
router.put("/creators/:id", ac.updateCreator);
router.post("/creators/:id/reset-password", ac.resetCreatorPassword);
router.get("/payouts", ac.listPayouts);
router.post("/payouts/generate", ac.generatePayoutsNow);
router.put("/payouts/:id", ac.updatePayout);

router.get("/formulas", c.listFormulas);
router.post("/formulas", c.createFormula);
router.put("/formulas/:id", c.updateFormula);
router.delete("/formulas/:id", c.deleteFormula);

module.exports = router;
