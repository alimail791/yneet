// /api/v1/zoommap — data behind the YNeet Zoom Map (frontend/src/pages/ZoomMapPage.jsx).
// The map's text (units → chapters → topics → facts) lives in the frontend;
// this route adds the numbers: each chapter's NEET weightage, how many bank
// questions it has, and the student's own accuracy per chapter and per bank
// topic — plus a 5-question practice set for any chapter or topic.
//
// No schema changes: reads Question, PracticeStat and AttemptResponse as they are.
// Answers go back through POST /practice/solve, so practice feeds Mistakes,
// Chapter Priority and the Zoom Map colours like any other practice.

const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { protect, requireActiveSubscription } = require("../middleware/auth");
const { SUBJECT_TOTAL, baselineChapters, keyOf } = require("../utils/weightage");
const { labelSource } = require("../utils/pyqSource");
const prisma = new PrismaClient();

// The map is NEET syllabus, so it draws on Class 11, 12 and Dropper questions
// whatever class the student is in (a Class 12 student can still zoom into Cell).
const NEET_CLASSES = ["11th", "12th", "Dropper"];
const SUBJECTS = new Set(Object.keys(SUBJECT_TOTAL));
const subjectOf = (req) => (SUBJECTS.has(req.query.subject) ? req.query.subject : "Biology");

router.use(protect);

// GET /zoommap/stats?subject=Biology
// → { chapters: { [chapterKey]: { expectedQs, bank, attempted, correct, topics: { [bankTopic]: { bank, n, c } } } } }
router.get("/stats", async (req, res) => {
  try {
    const subject = subjectOf(req);
    const userId = req.user.id;
    const qSel = { select: { chapter: true, topic: true } };
    const [bankRows, practice, responses] = await Promise.all([
      prisma.question.groupBy({ by: ["chapter", "topic"], where: { subject, classLevel: { in: NEET_CLASSES } }, _count: { _all: true } }),
      prisma.practiceStat.findMany({ where: { userId, question: { subject } }, select: { correct: true, question: qSel } }),
      prisma.attemptResponse.findMany({ where: { attempt: { userId }, selected: { not: null }, question: { subject } }, select: { isCorrect: true, question: qSel } }),
    ]);

    const chapters = {};
    const ch = (name) => (chapters[keyOf(name)] ||= { expectedQs: 0, bank: 0, attempted: 0, correct: 0, topics: {} });
    const tp = (c, topic) => (c.topics[topic || "General"] ||= { bank: 0, n: 0, c: 0 });

    for (const b of baselineChapters().filter((x) => x.subject === subject)) ch(b.chapter).expectedQs = Math.round(b.baseline * 10) / 10;
    for (const r of bankRows) {
      const c = ch(r.chapter);
      c.bank += r._count._all;
      tp(c, r.topic).bank += r._count._all;
    }
    const rows = [...practice.map((p) => ({ ok: p.correct, q: p.question })), ...responses.map((r) => ({ ok: r.isCorrect, q: r.question }))];
    for (const { ok, q } of rows) {
      if (!q) continue;
      const c = ch(q.chapter);
      const t = tp(c, q.topic);
      c.attempted++; t.n++;
      if (ok) { c.correct++; t.c++; }
    }
    res.json({ success: true, subject, chapters });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /zoommap/practice?subject=Biology&chapter=Evolution&match=darwin,hardy&limit=5
// Questions from that chapter (any spelling the bank uses) whose topic contains
// one of the match words; falls back to the whole chapter if the topic has too few.
// Questions the student already got right are served last.
router.get("/practice", requireActiveSubscription, async (req, res) => {
  try {
    const subject = subjectOf(req);
    const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 5));
    const wanted = keyOf(req.query.chapter);
    if (!wanted) return res.status(400).json({ success: false, message: "chapter is required" });
    const match = String(req.query.match || "").split(",").map((s) => s.trim()).filter((s) => s.length >= 2).slice(0, 15);

    const names = (await prisma.question.groupBy({ by: ["chapter"], where: { subject, classLevel: { in: NEET_CLASSES } } }))
      .map((r) => r.chapter).filter((n) => keyOf(n) === wanted);
    if (!names.length) return res.json({ success: true, questions: [], scope: "none" });

    const base = { subject, classLevel: { in: NEET_CLASSES }, chapter: { in: names } };
    const topicWhere = match.length ? { ...base, OR: match.map((m) => ({ topic: { contains: m, mode: "insensitive" } })) } : null;

    const pick = async (where) => {
      const ids = await prisma.question.findMany({ where, select: { id: true }, take: 400 });
      if (!ids.length) return [];
      const right = new Set((await prisma.practiceStat.findMany({ where: { userId: req.user.id, correct: true, questionId: { in: ids.map((i) => i.id) } }, select: { questionId: true } })).map((s) => s.questionId));
      const shuffled = ids.map((i) => i.id).sort(() => Math.random() - 0.5);
      return [...shuffled.filter((id) => !right.has(id)), ...shuffled.filter((id) => right.has(id))];
    };

    let scope = "topic";
    let order = topicWhere ? await pick(topicWhere) : [];
    if (order.length < limit) {
      const extra = (await pick(base)).filter((id) => !order.includes(id));
      if (!order.length) scope = "chapter";
      order = [...order, ...extra];
    }
    order = order.slice(0, limit);

    const qs = await prisma.question.findMany({
      where: { id: { in: order } },
      select: { id: true, subject: true, chapter: true, topic: true, difficulty: true, questionText: true, optionA: true, optionB: true, optionC: true, optionD: true, correctOpt: true, explanation: true, isPYQ: true, pyqYear: true },
    });
    const byId = Object.fromEntries(qs.map((q) => [q.id, q]));
    res.json({ success: true, scope, questions: order.map((id) => byId[id]).filter(Boolean).map(labelSource) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
