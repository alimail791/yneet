import { T, BADGES } from "./translations.mjs";

// The weekly promo posters for Instagram + Facebook (posted from the YNeet accounts).
//   Friday 7 PM IST    → the next YNeet poster
//   Sunday 7 PM IST    → the next ClassCoach poster
//   Saturday 7 PM IST  → the next FlyStudies poster
//   Wednesday 7 PM IST → one of that week's two posters again, in Tamil or Hindi
//                        (4-week cycle: Tamil YNeet, Hindi YNeet, Tamil ClassCoach,
//                        Hindi ClassCoach; translations in translations.mjs)
// Each list rotates in order (week 1 → poster 1 …, then starts over), so nothing
// repeats for about 4 months. Edit, add or reorder freely — but every claim must be
// true on the live site (prices, trial length, numbers).
//
//   audience  who it speaks to (shown as the badge): Students, Parents, Teachers,
//             Tutors, Coaching centres, Schools
//   label     short feature name
//   headline  big line; wrap a word in *stars* to colour it; \n breaks the line
//   sub       one supporting line
//   points    3 short benefit lines
//   cta       the button text
//   url       short, typeable address shown on the poster (Instagram captions have no links)
//   tags      extra hashtags

export const YNEET = [
  {
    audience: "Students", label: "NEET practice",
    headline: "*70,000+* NEET\nquestions. Free to start.",
    sub: "Previous-year papers, chapter tests and full mocks in one app.",
    points: ["NEET PYQs 2016–2026 with explanations", "Chapter tests + full mocks with +4/−1 marking", "Score, rank and weak chapters after every test"],
    cta: "Start free — 30 days", url: "yneet.in", tags: ["NEETPYQ", "NEETMockTest"],
  },
  {
    audience: "Parents", label: "Readiness test",
    headline: "Is your child\nreally *NEET-ready*?",
    sub: "Find out in 5 minutes — free, no login.",
    points: ["15 real NEET questions, NEET marking", "Instant score and weak areas", "Know where to focus before it's too late"],
    cta: "Take the free test", url: "yneet.in/neet-readiness", tags: ["NEETParents", "ParentsOfNEETAspirants"],
  },
  {
    audience: "Coaching centres", label: "Institute plan",
    headline: "NEET coaching?\nLess than *₹5 a day*\nper student",
    sub: "Your students practise daily at home. You see everything live.",
    points: ["Live progress per student and chapter", "Weekly progress report for parents", "Class 6–8 students free — no seat used"],
    cta: "Free 14-day pilot, 5 students", url: "yneet.in/institutes", tags: ["NEETCoaching", "CoachingCentre"],
  },
  {
    audience: "Students", label: "All-India Mock",
    headline: "Free *All-India*\nNEET Mock\nevery Sunday",
    sub: "Know exactly where you stand among NEET aspirants.",
    points: ["90 questions, real NEET pattern", "+4/−1 marking, timed like the exam", "Your All-India rank and weak chapters"],
    cta: "Join this Sunday", url: "yneet.in", tags: ["NEETMock", "AllIndiaMock"],
  },
  {
    audience: "Students & parents", label: "College Predictor",
    headline: "Which *MBBS college*\ncan your score get?",
    sub: "Free NEET College Predictor — All-India quota + 10 state quotas.",
    points: ["AIQ, TN, AP, Telangana, Kerala, Karnataka…", "UP, Maharashtra, Bihar, Rajasthan, Delhi", "Compare colleges side by side"],
    cta: "Predict free", url: "yneet.in/neet-college-predictor", tags: ["NEETCounselling", "MBBS"],
  },
  {
    audience: "Schools", label: "Free for Class 6–8",
    headline: "Free for\n*Class 6–8*",
    sub: "Build the NEET foundation early — at no cost to your school.",
    points: ["Chapter tests on your school syllabus", "Daily science puzzles", "A weekly Brain Teaser to keep them curious"],
    cta: "Share with your students", url: "yneet.in", tags: ["SchoolStudents", "NEETFoundation"],
  },
  {
    audience: "Students", label: "Chapter priority",
    headline: "Study the chapters\nthat *score most*",
    sub: "NEET chapter-wise weightage from past papers, free.",
    points: ["See which chapters carry the most marks", "A study plan built around them", "Practise each chapter's PYQs right away"],
    cta: "See the weightage", url: "yneet.in/neet-chapter-wise-weightage", tags: ["NEETStrategy", "NEETSyllabus"],
  },
  {
    audience: "Students", label: "Challenge a friend",
    headline: "Think you're better\nthan your *best friend*?",
    sub: "Send a test link. Same questions. See who wins.",
    points: ["Pick any YNeet test", "Share the challenge link on WhatsApp", "Compare scores, chapter by chapter"],
    cta: "Challenge a friend", url: "yneet.in", tags: ["StudyWithFriends", "NEETMotivation"],
  },
  {
    audience: "Coaching centres", label: "Free website widgets",
    headline: "Free NEET widgets\nfor *your website*",
    sub: "Keep students coming back to your coaching centre's site.",
    points: ["NEET question of the day, with answers", "NEET countdown and college predictor", "Copy-paste code or WordPress plugin"],
    cta: "Get the free widgets", url: "yneet.in/neet-question-widget", tags: ["CoachingCentre", "NEETCoaching"],
  },
  {
    audience: "Students", label: "Refer & earn",
    headline: "Bring 2 friends.\nGet *1 month free*.",
    sub: "Every friend who joins and confirms WhatsApp = 15 days free for you.",
    points: ["Share your own invite link", "Friends get a 45-day free trial", "No limit — keep earning free months"],
    cta: "Invite friends", url: "yneet.in", tags: ["ReferAndEarn", "NEETPreparation"],
  },
  {
    audience: "Students", label: "Free NEET tools",
    headline: "Every NEET tool,\n*free*, in one place",
    sub: "No login needed for most of them.",
    points: ["Photo & signature resizer for the form", "Score, rank and percentile calculators", "Physics & Chemistry formula sheets"],
    cta: "Open the tools", url: "yneet.in/neet-tools", tags: ["NEETRegistration", "NEETTools"],
  },
  {
    audience: "Parents", label: "Rank & college plan",
    headline: "Plan your child's\n*MBBS seat* with data",
    sub: "Free NEET Rank Predictor and Compare Colleges.",
    points: ["Expected rank from the score", "Colleges likely at that rank, quota by quota", "Fees and details side by side"],
    cta: "Try it free", url: "yneet.in/neet-rank-predictor", tags: ["NEETParents", "MBBSAdmission"],
  },
  {
    audience: "Students", label: "PYQ books",
    headline: "NEET PYQ books,\n*chapter-wise*",
    sub: "Solutions at the end of every chapter. Instant PDF.",
    points: ["Physics, Chemistry, Biology — ₹199 each", "All three for ₹499", "Free sample chapter booklets"],
    cta: "Get the books", url: "yneet.in/neet-pyq-books", tags: ["NEETBooks", "NEETPYQ"],
  },
  {
    audience: "Coaching centres", label: "Yearly plan",
    headline: "One seat.\nAny class, *9th to Dropper*.",
    sub: "₹1,200 per student per year. No GST.",
    points: ["Full mocks, chapter tests and PYQs", "Wrong answers saved to revise", "Nudge inactive students on WhatsApp"],
    cta: "Start the free pilot", url: "yneet.in/institutes", tags: ["NEETCoaching", "CoachingInstitute"],
  },
  {
    audience: "Students", label: "60-Second Sprint",
    headline: "5 questions.\n*60 seconds*. Every day.",
    sub: "A daily ranked speed round to sharpen NEET reflexes.",
    points: ["New sprint every day", "Ranked against other aspirants", "Builds speed for the real exam"],
    cta: "Play today's sprint", url: "yneet.in/neet-sprint", tags: ["NEETDaily", "NEETSpeed"],
  },
];

export const CLASSCOACH = [
  {
    audience: "Teachers", label: "Question paper generator",
    headline: "Question paper\nin *1 minute*",
    sub: "Not 2 hours of typing and formatting.",
    points: ["Pick class, subject and chapters", "Set your sections and marks", "4 sets (A/B/C/D) with answer keys"],
    cta: "Start free trial", url: "classcoach.in", tags: ["QuestionPaper", "TeacherTools"],
  },
  {
    audience: "Tutors", label: "OMR scanner",
    headline: "Check 60 OMR sheets\nwith *your phone*",
    sub: "No OMR machine. No special paper.",
    points: ["Print OMR sheets on plain A4", "Scan each sheet with the phone camera", "Marks calculated instantly"],
    cta: "Try it free", url: "classcoach.in", tags: ["OMR", "OMRSheet"],
  },
  {
    audience: "Coaching centres", label: "Institute plan",
    headline: "One system for\nyour *whole institute*",
    sub: "Every teacher, every batch — one dashboard.",
    points: ["Admin creates teacher logins", "Tests, grading and reports for every batch", "Free 14-day trial: 2 teachers, 20 students"],
    cta: "Start the free trial", url: "classcoach.in/pricing", tags: ["CoachingInstitute", "EdTech"],
  },
  {
    audience: "Schools", label: "Career aptitude test",
    headline: "Science, Commerce\nor Arts? *Ask the data.*",
    sub: "Career aptitude test for students after Class 10 and 12.",
    points: ["Aptitude + interest (RIASEC) test", "Stream & career report in 9 Indian languages", "One link for the whole batch + class summary"],
    cta: "Book a demo", url: "classcoach.in", tags: ["CareerGuidance", "AptitudeTest"],
  },
  {
    audience: "Teachers", label: "Online tests",
    headline: "Stop checking\nMCQ tests *by hand*",
    sub: "Results the moment students submit.",
    points: ["Create the test once", "Students attempt on their phones", "Objective answers grade themselves"],
    cta: "Start free trial", url: "classcoach.in", tags: ["OnlineTest", "AutoGrading"],
  },
  {
    audience: "Parents", label: "Parent reports",
    headline: "See *exactly* where\nyour child is weak",
    sub: "Ask your child's tutor to use ClassCoach.",
    points: ["Chapter-wise scores from every test", "Your own parent login — no app to install", "Real progress, not guesses"],
    cta: "Share with your tutor", url: "classcoach.in", tags: ["Parents", "ProgressReport"],
  },
  {
    audience: "Teachers", label: "AI test creation",
    headline: "Turn any PDF chapter\ninto a *test*",
    sub: "AI drafts the questions. You stay in control.",
    points: ["Upload your syllabus or a PDF", "AI drafts the questions", "You review, edit and publish"],
    cta: "Try it free", url: "classcoach.in", tags: ["AIForTeachers", "AIinEducation"],
  },
  {
    audience: "Teachers", label: "Live quiz",
    headline: "Make your class\n*beg for a quiz*",
    sub: "Revision that feels like a game.",
    points: ["Start a live quiz from your chapters", "Students join on phones with a code", "Live leaderboard on the board"],
    cta: "Start free trial", url: "classcoach.in", tags: ["LiveQuiz", "ClassroomGames"],
  },
  {
    audience: "Teachers", label: "Free paper generator",
    headline: "Free question paper\ngenerator. *No login.*",
    sub: "Need a paper for tomorrow's class test?",
    points: ["Pick class and subject", "Choose the language / medium", "Paper + answer key in about a minute"],
    cta: "Make one free", url: "classcoach.in/free-question-paper-generator", tags: ["FreeTools", "QuestionPaper"],
  },
  {
    audience: "Coaching centres", label: "NEET question bank",
    headline: "NEET coaching?\nYour *test bank* is ready",
    sub: "Build a NEET mock test in minutes.",
    points: ["98 NEET chapters — Physics, Chemistry, Biology", "2,100+ NEET previous-year questions", "Tagged by chapter and difficulty"],
    cta: "Start free trial", url: "classcoach.in/neet-test-generator", tags: ["NEETCoaching", "NEETMockTest"],
  },
  {
    audience: "Teachers", label: "Anti-copying sets",
    headline: "Students *copying*\nin your tests?",
    sub: "4 different papers, zero extra work.",
    points: ["Make one paper", "Questions & options shuffled into sets B, C, D", "Each set gets its own key and OMR sheet"],
    cta: "Try it free", url: "classcoach.in", tags: ["ExamTips", "QuestionPaper"],
  },
  {
    audience: "Students", label: "Career test",
    headline: "Class 10 done.\n*What next?*",
    sub: "Don't guess your stream. Test your strengths.",
    points: ["Verbal, numerical, logical, spatial aptitude", "What you actually enjoy (interest test)", "A stream & career report you can show parents"],
    cta: "Ask your school or tutor", url: "classcoach.in", tags: ["Class10", "CareerGuidance"],
  },
  {
    audience: "Teachers", label: "AI lesson plans",
    headline: "Tomorrow's lesson plan,\n*ready tonight*",
    sub: "AI lesson plan generator for a timed, ready-to-teach period.",
    points: ["Pick class, subject and topic", "Get a period-by-period plan", "Edit it to your own style"],
    cta: "Try it free", url: "classcoach.in", tags: ["LessonPlan", "AIForTeachers"],
  },
  {
    audience: "Tutors", label: "Built for tutors",
    headline: "Home tutor?\nRun it like a *pro coaching*",
    sub: "Big institutes have software. Now you do too.",
    points: ["Tests, grading and reports in one place", "Student and parent logins", "Works from your phone"],
    cta: "Start free — 14 days", url: "classcoach.in", tags: ["HomeTutor", "TuitionTeacher"],
  },
  {
    audience: "Teachers", label: "Get your Sunday back",
    headline: "Teachers: get your\n*Sunday* back",
    sub: "Saturday: make the test. Sunday: check 80 papers. Not any more.",
    points: ["Make the test in minutes", "Students attempt online or on OMR", "Grading and reports happen by themselves"],
    cta: "Start free trial", url: "classcoach.in", tags: ["TeacherLife", "TeacherTools"],
  },
];


// FlyStudies (flystudies.com) — study abroad. Posted Saturday 7 PM IST from the same accounts.
export const FLYSTUDIES = [
  {
    audience: "Students", label: "Study abroad",
    headline: "Study abroad?\nFrom course to *campus*,\none app.",
    sub: "Course match, SOP, documents, applications and visa — checked by AI.",
    points: ["Courses with fit, admit chance and cost in ₹", "AI catches document mistakes before you apply", "WhatsApp reminders for every deadline"],
    cta: "Start free", url: "flystudies.com", tags: ["StudyAbroad", "StudyAbroadFromIndia"],
  },
  {
    audience: "Students", label: "Free SOP checker",
    headline: "Is your SOP\n*copy-paste*?",
    sub: "Universities can tell. Check yours free in a minute.",
    points: ["Finds generic lines like \"since childhood\"", "Checks why course, university, country, career", "Drafts from your own story — no invented facts"],
    cta: "Check my SOP free", url: "flystudies.com", tags: ["SOP", "StatementOfPurpose"],
  },
  {
    audience: "Parents", label: "Know the real cost",
    headline: "What will abroad\n*really cost* in ₹?",
    sub: "Tuition + living + visa funds, before you pay anyone.",
    points: ["UK, Ireland, Canada, Germany, Australia, USA", "Visa funds calculator in rupees", "Compare offers on net cost after scholarships"],
    cta: "Calculate free", url: "flystudies.com", tags: ["StudyAbroadCost", "EducationLoan"],
  },
  {
    audience: "Students", label: "Document check",
    headline: "One *name mismatch*\ncan delay your visa",
    sub: "Passport says one thing, marksheet another? Find it now.",
    points: ["Name and date-of-birth mismatch check", "Passport and IELTS expiry warnings", "Old bank statements flagged"],
    cta: "Check my documents", url: "flystudies.com", tags: ["StudentVisa", "VisaDocuments"],
  },
  {
    audience: "Students", label: "Mock visa interview",
    headline: "Practise your\n*visa interview*\nbefore the real one",
    sub: "Country-specific questions, answered by voice.",
    points: ["UK, USA, Canada, Australia & more", "Scores clarity and consistency", "Shows what to fix in each answer"],
    cta: "Practise free", url: "flystudies.com", tags: ["VisaInterview", "F1Visa"],
  },
  {
    audience: "Consultants", label: "For consultants",
    headline: "Overseas education\nconsultant? Your own\n*branded* platform.",
    sub: "Your logo, colour and domain — FlyStudies runs underneath.",
    points: ["10-stage student pipeline + leads", "Document & SOP review queue", "WhatsApp alerts to you and your students"],
    cta: "Free trial", url: "flystudies.com", tags: ["OverseasEducation", "EducationConsultant"],
  },
  {
    audience: "Students", label: "Cheapest countries",
    headline: "Cheapest countries\nto *study abroad*\nfrom India",
    sub: "Ranked by real first-year cost in rupees.",
    points: ["Tuition + living cost for the visa", "Course length and work rights compared", "UK vs Canada, Germany vs Ireland…"],
    cta: "See the list", url: "flystudies.com/compare", tags: ["StudyInGermany", "StudyInUK"],
  },
  {
    audience: "Parents", label: "Parent view",
    headline: "Your child applying\nabroad? *See every step.*",
    sub: "A parent login with progress, deadlines and offers.",
    points: ["Stage-by-stage progress", "Deadline alerts on your WhatsApp", "Offers compared on cost"],
    cta: "Start free", url: "flystudies.com", tags: ["StudyAbroadParents", "Parents"],
  },
];

export const SITES = {
  yneet: {
    name: "YNeet", list: YNEET, day: 5, // Friday
    baseTags: ["YNeet", "NEET", "NEET2027", "NEETPreparation", "NEETAspirants", "RaiseAcademy"],
    footer: "YNeet · NEET practice for students, parents, schools and coaching centres",
  },
  classcoach: {
    name: "ClassCoach", list: CLASSCOACH, day: 0, // Sunday
    baseTags: ["ClassCoach", "Teachers", "TeachersOfIndia", "Tutor", "CoachingCentre", "EdTech"],
    footer: "ClassCoach · tests, grading and reports for teachers, tutors and institutes",
  },
  flystudies: {
    name: "FlyStudies", list: FLYSTUDIES, day: 6, // Saturday
    baseTags: ["FlyStudies", "StudyAbroad", "StudyAbroadIndia", "IndianStudents", "Masters", "RaiseAcademy"],
    footer: "FlyStudies · AI study-abroad platform for students, parents and consultants",
  },
};

// Week 0 = the week of Friday 4 Dec 2026. Poster for a slot = list[weeks since then % length].
const EPOCH = Date.UTC(2026, 11, 4);
export function posterFor(site, dateIst) {
  const s = SITES[site];
  const weeks = Math.floor((Date.parse(`${dateIst}T00:00:00Z`) - EPOCH) / (7 * 864e5));
  const i = ((weeks % s.list.length) + s.list.length) % s.list.length;
  return { ...s.list[i], index: i, site, siteName: s.name };
}

export const REGIONAL_DAY = 3; // Wednesday
export const REGIONAL_START = "2026-12-09";
const LANG_TAGS = { ta: ["NEETTamil", "TamilNadu", "Tamil"], hi: ["NEETHindi", "Hindi", "HindiMedium"] };

// Wednesday's poster: the same week's Friday/Sunday feature, translated.
export function regionalFor(dateIst) {
  const weeks = Math.floor((Date.parse(`${dateIst}T00:00:00Z`) - EPOCH) / (7 * 864e5));
  const lang = weeks % 2 === 0 ? "ta" : "hi";
  const site = Math.floor(weeks / 2) % 2 === 0 ? "yneet" : "classcoach";
  const p = posterFor(site, dateIst);
  const t = T[site][lang][p.index];
  return { ...p, ...t, lang, badge: BADGES[lang][p.audience], tags: [...p.tags, ...LANG_TAGS[lang]] };
}

export function captionFor(p) {
  const s = SITES[p.site];
  const plain = (t) => t.replace(/\*/g, "").replace(/\n/g, " ");
  const tags = [...new Set([...s.baseTags, ...p.tags])].map((t) => `#${t}`).join(" ");
  if (p.lang) return [plain(p.headline), "", p.sub, "", ...p.points.map((x) => `✅ ${x}`), "", `👉 ${p.cta}: ${p.url}`, p.badge, "", tags].join("\n").slice(0, 2200);
  return [
    `${plain(p.headline)}`,
    "",
    p.sub,
    "",
    ...p.points.map((x) => `✅ ${x}`),
    "",
    `👉 ${p.cta}: ${p.url}`,
    `For ${p.audience.toLowerCase()} · ${s.footer.split(" · ")[1]}`,
    "",
    tags,
  ].join("\n").slice(0, 2200);
}
