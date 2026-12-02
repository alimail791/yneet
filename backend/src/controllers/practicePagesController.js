// Public, no-login chapter practice pages for www.yneet.in (SEO).
// Each NEET chapter gets up to FREE_PER_CHAPTER questions — previous-year (PYQ)
// questions first, newest year first — with answers and explanations, so Google
// can index real content. The full chapter (timed test, score, weak topics)
// stays inside YNeet behind the free 30-day trial.
const { PrismaClient } = require("@prisma/client");
const { labelSource } = require("../utils/pyqSource");
const prisma = new PrismaClient();

const FREE_PER_CHAPTER = 10;
const MIN_QUESTIONS = 5; // skip chapters too thin to make a useful page
const NEET_CLASSES = ["11th", "12th", "Dropper"]; // foundation (6th–10th) excluded
const SUBJECT_ORDER = ["Physics", "Chemistry", "Biology"];
const CACHE_MS = 6 * 60 * 60 * 1000;

const slugify = (s) =>
  String(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();

// The bank spells some chapters several ways ("Cell: The Unit of Life" /
// "Cell — The Unit of Life", "d and f Block Elements" / "The d- and f-Block
// Elements") and has a few broad buckets ("Genetics", "Periodic Table"). Each
// page must be one NCERT chapter, so variants merge into a single page.
const keyOf = (s) =>
  String(s).toLowerCase().replace(/&/g, " and ").replace(/[—–:\-]/g, " ").replace(/\(.*?\)/g, " ")
    .replace(/^the\s+/, "").replace(/\s+/g, " ").trim();
const CANON = {
  Physics: {
    "kinetic theory of gases": "Kinetic Theory",
    "magnetism": "Magnetism and Matter",
    "ray optics": "Ray Optics and Optical Instruments",
    "rotational motion": "System of Particles and Rotational Motion",
    "nuclear physics": "Nuclei",
    "physical world and measurement": "Units and Measurements",
  },
  Chemistry: {
    "chemical bonding": "Chemical Bonding and Molecular Structure",
    "classification of elements and periodicity": "Classification of Elements and Periodicity in Properties",
    "periodic table": "Classification of Elements and Periodicity in Properties",
    "d and f block elements": "The d- and f-Block Elements",
    "p block elements": "The p-Block Elements",
    "organic chemistry": "Organic Chemistry: Some Basic Principles and Techniques",
    "organic chemistry basics": "Organic Chemistry: Some Basic Principles and Techniques",
    "organic chemistry basic principles": "Organic Chemistry: Some Basic Principles and Techniques",
    "organic chemistry some basic principles and techniques": "Organic Chemistry: Some Basic Principles and Techniques",
    "solid state": "The Solid State",
    "s block elements": "The s-Block Elements",
  },
  Biology: {
    "biotechnology principles and processes": "Biotechnology: Principles and Processes",
    "biotechnology and its applications": "Biotechnology and its Applications",
    "cell the unit of life": "Cell: The Unit of Life",
    "excretory products and their elimination": "Excretory Products and their Elimination",
    "genetics": "Principles of Inheritance and Variation",
  },
};
// Too broad to be one chapter page; their questions stay inside YNeet.
const SKIP = { Physics: ["mechanics"], Biology: ["plant physiology"] };
const canonical = (subject, chapter) => {
  const k = keyOf(chapter);
  if ((SKIP[subject] || []).includes(k)) return null;
  return { key: keyOf(CANON[subject]?.[k] || chapter), name: CANON[subject]?.[k] || null };
};

// Questions that only make sense with a picture ("connected as shown", "in the figure")
// can't be shown on the website, which has no diagrams: leave them off every public page.
const NEEDS_FIGURE = /<img|https?:\/\/|\[image|\bas shown\b|shown (?:below|above|here|alongside)|figure shown|diagram (?:given|shown|below)|given (?:figure|graph|diagram|circuit)|shown in (?:the )?(?:figure|graph|diagram|circuit)|(?:in|from|of) the (?:following |given )?(?:figure|fig\.|diagram|graph|circuit)\b|following (?:figure|diagram|graph|circuit)|\bfig\.\s*\d/i;
const needsFigure = (q) => [q.questionText, q.optionA, q.optionB, q.optionC, q.optionD].some((t) => NEEDS_FIGURE.test(String(t || "")));

let cache = null;

async function build() {
  const rows = await prisma.question.findMany({
    where: { classLevel: { in: NEET_CLASSES }, subject: { in: SUBJECT_ORDER } },
    select: {
      id: true, subject: true, chapter: true, topic: true, questionText: true,
      optionA: true, optionB: true, optionC: true, optionD: true, correctOpt: true,
      explanation: true, isPYQ: true, pyqYear: true, classLevel: true, createdAt: true,
    },
  });

  // CBSE board questions: not NEET PYQs (no "NEET 2023" badge, not in PYQ counts).
  for (let i = 0; i < rows.length; i++) rows[i] = labelSource(rows[i]);

  // Group by subject + chapter; the same question can exist for several class
  // levels, so de-duplicate on the question text.
  const groups = new Map();
  for (const q of rows) {
    if (!q.chapter || !q.questionText) continue;
    const canon = canonical(q.subject, q.chapter.trim());
    if (!canon) continue;
    const key = `${q.subject}|${canon.key}`;
    if (!groups.has(key)) groups.set(key, { subject: q.subject, chapter: canon.name, names: new Map(), seen: new Set(), qs: [], classes: new Set() });
    const g = groups.get(key);
    if (!canon.name) g.names.set(q.chapter.trim(), (g.names.get(q.chapter.trim()) || 0) + 1);
    g.classes.add(q.classLevel);
    const k = norm(q.questionText);
    if (g.seen.has(k)) continue;
    g.seen.add(k);
    g.qs.push(q);
  }

  const chapters = [];
  const usedSlugs = new Set();
  for (const g of groups.values()) {
    if (g.qs.length < MIN_QUESTIONS) continue;
    // Display name: the official one if mapped, else the most-used spelling.
    if (!g.chapter) g.chapter = [...g.names.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const pyqs = g.qs.filter((q) => q.isPYQ);
    // Stable order so pages don't change on every build: PYQs newest year first, then id.
    const order = (a, b) => (b.isPYQ - a.isPYQ) || ((b.pyqYear || 0) - (a.pyqYear || 0)) || (a.id < b.id ? -1 : 1);
    const free = [...g.qs].filter((q) => !needsFigure(q)).sort(order).slice(0, FREE_PER_CHAPTER).map((q) => ({
      id: q.id, topic: q.topic, question: q.questionText,
      // correctOpt is 0-based in the bank (A = 0); the website expects 1-based.
      options: [q.optionA, q.optionB, q.optionC, q.optionD], answer: q.correctOpt + 1,
      explanation: q.explanation, pyqYear: q.isPYQ ? q.pyqYear || null : null,
    }));
    let slug = `${slugify(g.subject)}/${slugify(g.chapter)}`;
    while (usedSlugs.has(slug)) slug += "-2";
    usedSlugs.add(slug);
    const years = [...new Set(pyqs.map((q) => q.pyqYear).filter(Boolean))].sort((a, b) => a - b);
    chapters.push({
      slug, subject: g.subject, chapter: g.chapter, total: g.qs.length, pyqCount: pyqs.length,
      pyqYears: years.length ? [years[0], years[years.length - 1]] : null,
      classes: NEET_CLASSES.filter((c) => g.classes.has(c)),
      topics: [...new Set(g.qs.map((q) => q.topic).filter(Boolean))].slice(0, 12),
      questions: free,
    });
  }
  chapters.sort((a, b) => SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject) || a.chapter.localeCompare(b.chapter));
  await attachWeightage(chapters, groups);

  // One-question pages (/neet-question/<text-slug>-<id>). Only questions good
  // enough to stand alone as a page: a real explanation, four options, no
  // images or HTML Google would see as broken. Same stable order as above.
  const byChapter = [];
  for (const c of chapters) {
    const g = groups.get(`${c.subject}|${keyOf(c.chapter)}`) || [...groups.values()].find((x) => x.chapter === c.chapter && x.subject === c.subject);
    if (!g) continue;
    const order = (a, b) => (b.isPYQ - a.isPYQ) || ((b.pyqYear || 0) - (a.pyqYear || 0)) || (a.id < b.id ? -1 : 1);
    const list = [...g.qs].filter((q) => pageWorthy(q)).sort(order).map((q) => questionPage(q, c));
    if (list.length) byChapter.push(list);
  }
  // Interleave chapters (round-robin) so a capped build still covers every chapter.
  const questionPages = [];
  for (let i = 0; byChapter.some((l) => i < l.length); i++) for (const l of byChapter) if (i < l.length) questionPages.push(l[i]);
  const questionById = new Map(questionPages.map((q) => [q.id, q]));
  for (const c of chapters) c.questionPageCount = byChapter.find((l) => l[0].chapterSlug === c.slug)?.length || 0;
  return { at: Date.now(), chapters, questionPages, questionById, school: await buildSchool(), book: bookChapters(chapters, groups) };
}

// Class 6–10 one-question pages (/class-<n>-questions/<slug>), grouped by
// class, then subject, then chapter. Same quality bar as the NEET pages but a
// shorter minimum explanation (school explanations are one clear sentence).
const SCHOOL_CLASSES = ["6th", "7th", "8th", "9th", "10th"];
async function buildSchool() {
  const rows = await prisma.question.findMany({
    where: { classLevel: { in: SCHOOL_CLASSES }, subject: { in: SUBJECT_ORDER } },
    select: {
      id: true, subject: true, chapter: true, topic: true, questionText: true,
      optionA: true, optionB: true, optionC: true, optionD: true, correctOpt: true,
      explanation: true, classLevel: true, createdAt: true,
    },
  });
  const classes = [];
  const pages = [];
  for (const cl of SCHOOL_CLASSES) {
    const classNum = parseInt(cl, 10);
    const seen = new Set();
    const chapterMap = new Map();
    for (const q of rows) {
      if (q.classLevel !== cl || !q.chapter || !pageWorthy(q, 30)) continue;
      const k = norm(q.questionText);
      if (seen.has(k)) continue;
      seen.add(k);
      const ck = `${q.subject}|${keyOf(q.chapter)}`;
      if (!chapterMap.has(ck)) chapterMap.set(ck, { subject: q.subject, chapter: q.chapter.trim(), qs: [] });
      chapterMap.get(ck).qs.push(q);
    }
    const chs = [...chapterMap.values()].sort((a, b) => SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject) || a.chapter.localeCompare(b.chapter));
    if (!chs.length) continue;
    const used = new Set();
    const summary = [];
    for (const ch of chs) {
      let slug = slugify(ch.chapter) || "chapter";
      while (used.has(slug)) slug += "-2";
      used.add(slug);
      const list = ch.qs.sort((a, b) => (a.createdAt - b.createdAt) || (a.id < b.id ? -1 : 1)).map((q) => ({
        id: q.id, slug: questionSlug(q), classNum, subject: q.subject, chapter: ch.chapter, chapterSlug: slug,
        topic: q.topic, question: q.questionText, options: [q.optionA, q.optionB, q.optionC, q.optionD],
        answer: q.correctOpt + 1, explanation: q.explanation, pyqYear: null,
        datePublished: q.createdAt ? new Date(q.createdAt).toISOString() : null,
      }));
      pages.push(...list);
      summary.push({ subject: ch.subject, chapter: ch.chapter, slug, count: list.length });
    }
    classes.push({ classNum, total: summary.reduce((s, c) => s + c.count, 0), chapters: summary });
  }
  return { classes, pages, byId: new Map(pages.map((q) => [q.id, q])) };
}

// NEET weightage per chapter page (same numbers as the app's Chapter Priority
// map) plus the topics asked most often in its PYQs. A page can cover several
// syllabus entries (p-Block 13–14 + 15–18), so matching sums them.
const WEIGHT_ALIAS = { unitsandmeasurements: "physicalworldandmeasurement", thesolidstate: "solidstate" };
async function attachWeightage(chapters, groups) {
  let all = [];
  try { all = await require("./weightageController").publicWeightage(); } catch (e) { console.error("weightage for practice pages:", e.message); return; }
  const wKey = (s) => String(s || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");
  for (const c of chapters) {
    const k = WEIGHT_ALIAS[wKey(c.chapter)] || wKey(c.chapter);
    const m = all.filter((w) => w.subject === c.subject && (w.key === k || w.key.startsWith(k)));
    const g = groups.get(`${c.subject}|${keyOf(c.chapter)}`);
    const topicCount = new Map();
    for (const q of g?.qs || []) if (q.isPYQ && q.topic && norm(q.topic) !== norm(c.chapter)) topicCount.set(q.topic.trim(), (topicCount.get(q.topic.trim()) || 0) + 1);
    c.topTopics = [...topicCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([topic, count]) => ({ topic, count }));
    if (!m.length) { c.weightage = null; continue; }
    const q = m.reduce((a, w) => a + w.expectedQs, 0);
    c.ncertOrder = Math.min(...m.map((w) => all.indexOf(w))); // baseline list is in NCERT order (11th, then 12th)
    c.weightage = {
      expectedQs: Math.round(q * 10) / 10,
      marks: Math.round(q * 4),
      classLevel: [...new Set(m.map((w) => w.classLevel))].join(" + "),
      yearsAppeared: Math.max(...m.map((w) => w.yearsAppeared)),
      yearsUsed: Math.max(...m.map((w) => w.yearsUsed)),
    };
  }
  // Rank within subject and a simple priority label.
  for (const subject of SUBJECT_ORDER) {
    const list = chapters.filter((c) => c.subject === subject && c.weightage).sort((a, b) => b.weightage.expectedQs - a.weightage.expectedQs);
    list.forEach((c, i) => {
      c.weightage.rank = i + 1;
      c.weightage.ofChapters = list.length;
      c.weightage.priority = i < Math.ceil(list.length / 3) ? "High" : i < Math.ceil((2 * list.length) / 3) ? "Medium" : "Low";
    });
  }
}

// NEET PYQ books (books/ in this repo): every real NEET PYQ per chapter, in
// NCERT order. CBSE board PYQs (imported with ids starting "pyq") are left out,
// as are questions that need a figure.

function bookChapters(chapters, groups) {
  const out = [];
  for (const c of chapters) {
    const g = groups.get(`${c.subject}|${keyOf(c.chapter)}`);
    if (!g) continue;
    const qs = g.qs
      .filter((q) => q.isPYQ && q.pyqYear && !String(q.id).startsWith("pyq"))
      .filter((q) => [q.optionA, q.optionB, q.optionC, q.optionD].every((o) => String(o || "").trim()) && q.correctOpt >= 0 && q.correctOpt <= 3)
      .filter((q) => !needsFigure(q))
      .sort((a, b) => (b.pyqYear - a.pyqYear) || (a.id < b.id ? -1 : 1))
      .map((q) => ({
        year: q.pyqYear, topic: q.topic || "", question: q.questionText,
        options: [q.optionA, q.optionB, q.optionC, q.optionD], answer: q.correctOpt + 1, explanation: q.explanation || "",
      }));
    if (!qs.length) continue;
    out.push({
      subject: c.subject, chapter: c.chapter, slug: c.slug, order: c.ncertOrder ?? 999,
      classLevel: c.weightage?.classLevel || "", weightage: c.weightage || null, questions: qs,
    });
  }
  return out.sort((a, b) => SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject) || a.order - b.order || a.chapter.localeCompare(b.chapter));
}

// GET /api/v1/public/pyq-book?subject=Biology → chapters with all their NEET PYQs.
exports.pyqBook = async (req, res) => {
  try {
    const { book } = await data();
    const subject = SUBJECT_ORDER.find((s) => s.toLowerCase() === String(req.query.subject || "").toLowerCase());
    const chapters = subject ? book.filter((c) => c.subject === subject) : book;
    res.set("Cache-Control", "no-store");
    res.json({ success: true, generatedAt: new Date().toISOString(), chapters });
  } catch (err) {
    console.error("pyq book error:", err);
    res.status(500).json({ success: false, message: "Could not build PYQ book" });
  }
};

const MIN_EXPLANATION = 60;
const pageWorthy = (q, minExplanation = MIN_EXPLANATION) =>
  String(q.questionText).trim().length >= 15 &&
  String(q.explanation || "").trim().length >= minExplanation &&
  [q.optionA, q.optionB, q.optionC, q.optionD].every((o) => String(o || "").trim()) &&
  q.correctOpt >= 0 && q.correctOpt <= 3 &&
  !needsFigure(q);

// The URL carries the first words of the question (what students search for)
// plus the id, which is what the page is looked up by.
const questionSlug = (q) => {
  const words = slugify(q.questionText).split("-").filter(Boolean).slice(0, 10).join("-") || "question";
  return `${words}-${q.id}`;
};
const questionPage = (q, c) => ({
  id: q.id, slug: questionSlug(q), subject: c.subject, chapter: c.chapter, chapterSlug: c.slug,
  topic: q.topic, question: q.questionText,
  options: [q.optionA, q.optionB, q.optionC, q.optionD], answer: q.correctOpt + 1, // bank is 0-based, website 1-based
  explanation: q.explanation, pyqYear: q.isPYQ ? q.pyqYear || null : null, boardYear: q.boardYear || null,
  datePublished: q.createdAt ? new Date(q.createdAt).toISOString() : null,
});

// Same-chapter neighbours for "More questions" links on a question page.
function relatedTo(d, q, n = 8) {
  const same = d.questionPages.filter((x) => x.chapterSlug === q.chapterSlug && x.id !== q.id);
  const at = Math.max(0, d.questionPages.filter((x) => x.chapterSlug === q.chapterSlug).findIndex((x) => x.id === q.id));
  return [...same.slice(at), ...same.slice(0, at)].slice(0, n).map(({ id, slug, question, pyqYear }) => ({ id, slug, question: question.slice(0, 140), pyqYear }));
}

async function data() {
  if (!cache || Date.now() - cache.at > CACHE_MS) cache = await build();
  return cache;
}

// GET /api/v1/public/practice            → chapter list (no questions)
// GET /api/v1/public/practice?full=1     → every chapter with its free questions (used at website build time)
exports.listChapters = async (req, res) => {
  try {
    const { chapters } = await data();
    res.set("Cache-Control", "public, max-age=3600");
    if (req.query.full === "1") return res.json({ success: true, freePerChapter: FREE_PER_CHAPTER, chapters });
    res.json({ success: true, freePerChapter: FREE_PER_CHAPTER, chapters: chapters.map(({ questions, ...c }) => c) });
  } catch (err) {
    console.error("practice list error:", err);
    res.status(500).json({ success: false, message: "Could not load chapters" });
  }
};

// GET /api/v1/public/practice/:subject/:chapter
exports.getChapter = async (req, res) => {
  try {
    const { chapters } = await data();
    const slug = `${req.params.subject}/${req.params.chapter}`.toLowerCase();
    const c = chapters.find((x) => x.slug === slug);
    if (!c) return res.status(404).json({ success: false, message: "Chapter not found" });
    res.set("Cache-Control", "public, max-age=3600");
    res.json({ success: true, chapter: c });
  } catch (err) {
    console.error("practice chapter error:", err);
    res.status(500).json({ success: false, message: "Could not load chapter" });
  }
};

// GET /api/v1/public/questions?limit=3000
//   → the first <limit> one-question pages (chapters interleaved), each with
//     its related links. Used at website build time to write static pages.
// GET /api/v1/public/questions?index=1&limit=…
//   → only {slug, chapterSlug, question} per page (chapter pages' link lists).
exports.listQuestionPages = async (req, res) => {
  try {
    const d = await data();
    const limit = Math.max(0, Math.min(parseInt(req.query.limit, 10) || 3000, d.questionPages.length));
    const pages = d.questionPages.slice(0, limit);
    res.set("Cache-Control", "public, max-age=3600");
    if (req.query.index === "1") {
      return res.json({ success: true, total: d.questionPages.length, pages: pages.map(({ slug, chapterSlug, question, pyqYear }) => ({ slug, chapterSlug, question: question.slice(0, 140), pyqYear })) });
    }
    res.json({ success: true, total: d.questionPages.length, pages: pages.map((q) => ({ ...q, related: relatedTo(d, q) })) });
  } catch (err) {
    console.error("question pages list error:", err);
    res.status(500).json({ success: false, message: "Could not load questions" });
  }
};

// GET /api/v1/public/questions/daily?date=YYYY-MM-DD
//   → one question per subject for the daily YouTube Shorts (shorts-bot/).
// Only questions short enough to read on a phone in a few seconds. Walks each
// subject's list one step per day (IST), so nothing repeats until the list is done.
const SHORT_LIMITS = { question: 230, option: 55, explanation: 600 };
const shortsFriendly = (q) =>
  q.question.length <= SHORT_LIMITS.question && q.options.every((o) => String(o).length <= SHORT_LIMITS.option) &&
  !/\n.*\n.*\n/.test(q.question) && !/\b(?:match (?:the )?(?:list|column)|assertion|statement[- ]?i\b)/i.test(q.question);
exports.dailyShorts = async (req, res) => {
  try {
    const d = await data();
    const ist = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(req.query.date || "") ? req.query.date : ist;
    const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
    const picks = SUBJECT_ORDER.map((subject) => {
      const list = d.questionPages.filter((q) => q.subject === subject && shortsFriendly(q));
      if (!list.length) return null;
      const q = list[(day * 7919) % list.length]; // fixed stride: spreads chapters across days
      return { ...q, explanation: String(q.explanation).slice(0, SHORT_LIMITS.explanation) };
    }).filter(Boolean);
    res.set("Cache-Control", "no-store");
    res.json({ success: true, date, questions: picks });
  } catch (err) {
    console.error("daily shorts error:", err);
    res.status(500).json({ success: false, message: "Could not pick questions" });
  }
};

// GET /api/v1/public/questions/:slug — one page, looked up by the id at the end
// of the slug (so an edited question keeps working under its old URL).
exports.getQuestionPage = async (req, res) => {
  try {
    const d = await data();
    const id = String(req.params.slug).split("-").pop();
    const q = d.questionById.get(id);
    if (!q) return res.status(404).json({ success: false, message: "Question not found" });
    res.set("Cache-Control", "public, max-age=3600");
    res.json({ success: true, question: { ...q, related: relatedTo(d, q) } });
  } catch (err) {
    console.error("question page error:", err);
    res.status(500).json({ success: false, message: "Could not load question" });
  }
};

// GET /api/v1/public/school-questions
//   → classes 6–10 with their chapters, plus every page (website build time).
// GET /api/v1/public/school-questions?class=9   → one class's chapters + short links (browser).
exports.listSchoolPages = async (req, res) => {
  try {
    const { school } = await data();
    res.set("Cache-Control", "public, max-age=3600");
    const n = parseInt(req.query.class, 10);
    if (n) {
      const cl = school.classes.find((c) => c.classNum === n);
      if (!cl) return res.status(404).json({ success: false, message: "Class not found" });
      const links = school.pages.filter((q) => q.classNum === n).map(({ slug, chapterSlug, question }) => ({ slug, chapterSlug, question: question.slice(0, 140) }));
      return res.json({ success: true, classes: school.classes.map(({ chapters, ...c }) => c), class: cl, links });
    }
    res.json({ success: true, classes: school.classes, pages: school.pages.map((q) => ({ ...q, related: schoolRelated(school, q) })) });
  } catch (err) {
    console.error("school pages list error:", err);
    res.status(500).json({ success: false, message: "Could not load questions" });
  }
};

// GET /api/v1/public/school-questions/:slug
exports.getSchoolPage = async (req, res) => {
  try {
    const { school } = await data();
    const q = school.byId.get(String(req.params.slug).split("-").pop());
    if (!q) return res.status(404).json({ success: false, message: "Question not found" });
    res.set("Cache-Control", "public, max-age=3600");
    res.json({ success: true, question: { ...q, related: schoolRelated(school, q) } });
  } catch (err) {
    console.error("school page error:", err);
    res.status(500).json({ success: false, message: "Could not load question" });
  }
};

function schoolRelated(school, q, n = 8) {
  const same = school.pages.filter((x) => x.classNum === q.classNum && x.chapterSlug === q.chapterSlug);
  const at = Math.max(0, same.findIndex((x) => x.id === q.id));
  return [...same.slice(at + 1), ...same.slice(0, at)].slice(0, n).map(({ id, slug, question }) => ({ id, slug, question: question.slice(0, 140), pyqYear: null }));
}

// GET /api/v1/public/readiness — the free "NEET Readiness Score" quiz on
// www.yneet.in/neet-readiness. 15 questions in NEET's subject weighting
// (Biology is half the paper), each from a different chapter so the result
// can name weak chapters and link to their free practice pages. Answers are
// included: it's a no-login marketing quiz, scored in the browser.
const READINESS_MIX = { Physics: 4, Chemistry: 4, Biology: 7 };
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

exports.readinessQuiz = async (req, res) => {
  try {
    const { chapters } = await data();
    const questions = [];
    for (const [subject, n] of Object.entries(READINESS_MIX)) {
      for (const c of shuffle(chapters.filter((x) => x.subject === subject)).slice(0, n)) {
        const q = shuffle(c.questions)[0];
        if (!q) continue;
        questions.push({
          id: q.id, subject, chapter: c.chapter, slug: c.slug, question: q.question,
          options: q.options, answer: q.answer, explanation: q.explanation, pyqYear: q.pyqYear,
        });
      }
    }
    res.set("Cache-Control", "no-store");
    res.json({ success: true, questions });
  } catch (err) {
    console.error("readiness quiz error:", err);
    res.status(500).json({ success: false, message: "Could not load the quiz" });
  }
};

exports._internal = { build, slugify, keyOf, canonical };
exports.practiceData = data;

// Chapter PYQ widget (www.yneet.in/embed/pyq) that schools, institutes and
// coaching centres put on their own sites. 5 questions a day from one chapter,
// rotating through the chapter's public question pages (the same questions
// already public on www.yneet.in), PYQs first.
//   GET /api/v1/public/practice/:subject/:chapter/daily
//   GET /api/v1/public/school-questions/daily?class=9&chapter=<chapterSlug>
const WIDGET_PER_DAY = 5;
const istDay = () => Math.floor((Date.now() + 5.5 * 3600e3) / 86400e3);
function widgetSet(list) {
  const pyqs = list.filter((q) => q.pyqYear);
  const pool = pyqs.length >= WIDGET_PER_DAY ? pyqs : list;
  if (pool.length <= WIDGET_PER_DAY) return pool;
  const start = (istDay() * WIDGET_PER_DAY) % pool.length;
  return Array.from({ length: WIDGET_PER_DAY }, (_, i) => pool[(start + i) % pool.length]);
}
const widgetQ = ({ id, slug, question, options, answer, explanation, pyqYear }) => ({ id, slug, question, options, answer, explanation, pyqYear: pyqYear || null });

exports.chapterDaily = async (req, res) => {
  try {
    const d = await data();
    const slug = `${req.params.subject}/${req.params.chapter}`.toLowerCase();
    const c = d.chapters.find((x) => x.slug === slug);
    if (!c) return res.status(404).json({ success: false, message: "Chapter not found" });
    const list = d.questionPages.filter((q) => q.chapterSlug === slug);
    const qs = widgetSet(list.length ? list : c.questions);
    res.set("Cache-Control", "public, max-age=1800");
    res.json({ success: true, chapter: { slug: c.slug, subject: c.subject, chapter: c.chapter, total: c.total, pyqCount: c.pyqCount }, questions: qs.map(widgetQ) });
  } catch (err) {
    console.error("chapter daily error:", err);
    res.status(500).json({ success: false, message: "Could not load questions" });
  }
};

exports.schoolChapterDaily = async (req, res) => {
  try {
    const { school } = await data();
    const n = parseInt(req.query.class, 10);
    const slug = String(req.query.chapter || "").toLowerCase();
    const cl = school.classes.find((c) => c.classNum === n);
    const ch = cl?.chapters.find((c) => c.slug === slug);
    if (!ch) return res.status(404).json({ success: false, message: "Chapter not found" });
    const list = school.pages.filter((q) => q.classNum === n && q.chapterSlug === slug);
    res.set("Cache-Control", "public, max-age=1800");
    res.json({ success: true, chapter: { slug, classNum: n, subject: ch.subject, chapter: ch.chapter, total: list.length }, questions: widgetSet(list).map(widgetQ) });
  } catch (err) {
    console.error("school chapter daily error:", err);
    res.status(500).json({ success: false, message: "Could not load questions" });
  }
};

// Mixed "PYQ of the day" for the widget when no chapter is picked
// (www.yneet.in/embed/pyq?chapter=mixed): 2 Physics, 2 Chemistry, 2 Biology
// NEET PYQs a day, rotating through each subject's public question pages.
//   GET /api/v1/public/practice-daily-mixed
const MIXED_PER_SUBJECT = 2;
exports.mixedDaily = async (req, res) => {
  try {
    const d = await data();
    const day = istDay();
    const picks = SUBJECT_ORDER.map((s) => {
      const all = d.questionPages.filter((q) => q.subject === s);
      const pool = all.filter((q) => q.pyqYear).length >= MIXED_PER_SUBJECT ? all.filter((q) => q.pyqYear) : all;
      if (pool.length <= MIXED_PER_SUBJECT) return pool;
      const start = (day * MIXED_PER_SUBJECT) % pool.length;
      return Array.from({ length: MIXED_PER_SUBJECT }, (_, i) => pool[(start + i) % pool.length]);
    });
    const questions = [];
    for (let i = 0; i < MIXED_PER_SUBJECT; i++) for (const l of picks) if (l[i]) questions.push({ ...widgetQ(l[i]), subject: l[i].subject, chapter: l[i].chapter, chapterSlug: l[i].chapterSlug });
    res.set("Cache-Control", "public, max-age=1800");
    res.json({ success: true, chapter: { slug: "mixed", subject: "Mixed", chapter: "PYQs of the day", total: d.questionPages.filter((q) => q.pyqYear).length }, questions });
  } catch (err) {
    console.error("mixed daily error:", err);
    res.status(500).json({ success: false, message: "Could not load questions" });
  }
};
