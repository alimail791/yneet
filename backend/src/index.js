require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();
// Railway (like most PaaS platforms) sits behind a reverse proxy that adds an
// X-Forwarded-For header. Without telling Express to trust it, express-rate-limit
// throws ERR_ERL_UNEXPECTED_X_FORWARDED_FOR on every request and the endpoint
// crashes — this happened to be surfacing as an SSO bridge failure. `1` means
// trust exactly one hop of proxy (Railway's own edge), which is correct here.
app.set("trust proxy", 1);
// White-label partner portals: their hosts get the branded web app from here
// (before helmet, whose default CSP would block the Razorpay checkout).
app.use(require("./utils/portalServer")());
app.use(helmet());
const allowedOrigins = [process.env.FRONTEND_URL, process.env.RAISE_ACADEMY_FRONTEND_URL].filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true, credentials: true }));
// Razorpay webhook needs the raw body for its signature check.
app.post("/api/v1/portal/razorpay-webhook", express.raw({ type: "*/*", limit: "1mb" }), require("./controllers/portalController").webhook);
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

// Server-to-server calls from Raise Academy (bulk institute adds) sit before the rate limiter.
app.use("/api/v1/internal", require("./routes/internal"));
app.use("/api/v1/games", require("./routes/games"));

app.use("/api", require("./middleware/portalBrandFilter"));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use("/api", limiter);

app.use("/api/v1/public",    require("./routes/public"));
app.use("/api/v1/auth",      require("./routes/auth"));
app.use("/api/v1/user",      require("./routes/user"));
app.use("/api/v1/mock",      require("./routes/mock"));
app.use("/api/v1/quiz",      require("./routes/quiz"));
app.use("/api/v1/practice",  require("./routes/practice"));
app.use("/api/v1/dashboard", require("./routes/dashboard"));
app.use("/api/v1/mistakes",  require("./routes/mistakes"));
app.use("/api/v1/planner",   require("./routes/planner"));
app.use("/api/v1/weightage", require("./routes/weightage"));
app.use("/api/v1/zoommap",   require("./routes/zoommap")); // Zoom Map: chapter/topic accuracy + topic practice
app.use("/api/v1/leaderboard", require("./routes/leaderboard"));
app.use("/api/v1/subscription", require("./routes/subscription"));
app.use("/api/v1/parent-pay", require("./routes/parentPay")); // public: parent pays for a student (no login)
app.use("/api/v1/add-parent", require("./routes/addParent")); // public: add a parent's WhatsApp (no login)
app.use("/api/v1/content",   require("./routes/content"));
app.use("/api/v1/shorts",    require("./routes/shorts"));
app.use("/api/v1/creator",   require("./routes/creator"));
app.use("/api/v1/partner",   require("./routes/partner"));  // white-label partner console
app.use("/api/v1/portal",    require("./routes/portal"));   // white-label portal students
app.use("/api/v1/portal-admin", require("./routes/portalAdmin")); // white-label owner admin
app.use("/api/v1/ai",        require("./routes/ai"));
app.use("/api/v1/admin",     require("./routes/admin"));
app.use("/api/v1/push",      require("./routes/push"));
app.use("/api/v1/sprint",    require("./routes/sprint"));
app.use("/api/v1/weekly",    require("./routes/weekly"));
app.use("/api/v1/allindia",  require("./routes/allIndia"));
app.use("/api/v1/ask",       require("./routes/doubts"));
app.use("/api/v1/question-reports", require("./routes/questionReports"));

app.get("/health", (_, res) => res.json({ status: "ok", app: "YNeet" }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || "Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 YNeet API running on port ${PORT}`));

require("./utils/scheduledJobs").startScheduledJobs();
require("./utils/pushJobs").startPushJobs();
require("./utils/instituteDrip").startInstituteDrip();
require("./utils/partnerJobs").startPartnerJobs();
require("./utils/crmSync").startCrmSync();

// One line at startup with the live test catalogue (counts per class/type/subject
// and question counts) — read from the Railway logs for sales material.
setTimeout(async () => {
  try {
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    const rows = await prisma.mockTest.groupBy({
      by: ["classLevel", "type", "subject"], where: { isActive: true },
      _count: { _all: true }, _min: { totalQs: true }, _max: { totalQs: true }, _avg: { totalQs: true, durationMin: true },
    });
    const [questions, pyq, bySubject] = await Promise.all([
      prisma.question.count(), prisma.question.count({ where: { isPYQ: true } }),
      prisma.question.groupBy({ by: ["subject"], _count: { _all: true } }),
    ]);
    console.log("TEST_CATALOGUE " + JSON.stringify({
      tests: rows.map((r) => ({ c: r.classLevel, t: r.type, s: r.subject, n: r._count._all, qMin: r._min.totalQs, qMax: r._max.totalQs, qAvg: Math.round(r._avg.totalQs || 0), min: Math.round(r._avg.durationMin || 0) })),
      questions, pyq, bySubject: bySubject.map((b) => ({ s: b.subject, n: b._count._all })),
    }));
  } catch (e) { console.warn("TEST_CATALOGUE failed:", e.message); }
}, 15000);
