import { useState } from "react";
import { Link } from "react-router-dom";
import { platformName } from "../utils/brand";
import { PARTNER_TOKEN } from "./consoleApi";
import { LegalLinks } from "../legal/LegalPages";

// Public landing page of the partner host (partners.<domain> and the bare domain):
// sells the white-label NEET test series to YouTubers, Instagram pages and teachers.
const FEE = 199; // Dec 2026: was 400 (keep in sync with PARTNER_PLATFORM_FEE)
const MIN = 399; // PARTNER_MIN_PRICE (was 600)
const GATEWAY = 0.0236;
const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const WHO = [
  ["▶️", "NEET YouTube channels", "Turn your subscribers into paying students of your own test series."],
  ["📸", "Instagram & Telegram pages", "Give your followers a serious practice platform with your name on it."],
  ["🏫", "Coaching centres & tutors", "Professional online mocks for your batch, without buying software."],
];
const STUDENT = [
  ["📝", "1,200+ ready tests", "Full NEET mocks (720-mark pattern with negative marking), half mocks, subject and chapter tests."],
  ["📚", "Chapter & subject tests", "Physics, Chemistry, Botany and Zoology, chapter by chapter."],
  ["📅", "Previous year questions", "4,800+ NEET PYQs, year-wise and chapter-wise."],
  ["📊", "Rank & weak-area analysis", "Score, accuracy, subject split and the chapters to fix first."],
  ["⚡", "Daily quiz & practice", "Short daily practice that keeps students coming back."],
  ["❌", "Mistake notebook & planner", "Every wrong answer saved for revision, plus a study planner."],
];
const STEPS = [
  ["Sign up free", "Create your partner account in 2 minutes. We approve within 24 hours."],
  ["Make it yours", "Add your logo, colour and monthly price. Your site goes live at yourname.neetseries.in."],
  ["Share your link", "Ready-made QR code, poster and WhatsApp/Instagram messages from your dashboard."],
  ["Earn every month", "Students pay on your site. Your share goes to your bank automatically or every Monday."],
];
const DASH = ["Student list, logins and activation", "Rank list and weak subjects of your students", "Earnings and payout statements", "Branding, price and free-trial settings", "Shared-login alerts", "Share kit: link, QR, poster, captions"];
const FAQ = [
  ["Will my students see any other brand?", "No. Your portal shows only your name, logo and colours — on every page, payment screen and message."],
  ["Do I need a website or any technical skill?", "No. Your portal is ready at yourname.neetseries.in the day you're approved. You only share the link."],
  ["How much does it cost?", `No setup fee and no monthly minimum. We keep ₹${FEE} per active student per month; the rest of your price is yours, minus about 2.36% payment-gateway charges.`],
  ["How do I get paid?", "Choose automatic split (your share goes to your bank a few days after each payment), a weekly payout every Monday, or prepaid logins where you collect from students yourself."],
  ["Who makes the tests?", "Our academic team creates and updates the full NEET question bank, mocks and PYQs. You focus on teaching and promoting."],
  ["What if a student shares their login?", "Each login works on one device at a time, and your dashboard flags logins used on many devices so you can reset or switch them off."],
  ["Can I set my own price?", "Yes, from ₹399 per student per month. You can also offer 3, 6 and 12-month plans and a free trial."],
];

function Calculator() {
  const [students, setStudents] = useState(100);
  const [price, setPrice] = useState(900);
  const p = Math.max(MIN, Number(price) || MIN);
  const each = Math.max(0, p - FEE - p * GATEWAY);
  return (
    <div className="card" style={{ padding: 24, maxWidth: 560, margin: "0 auto" }}>
      <label className="form-label">Paying students per month: <b>{students}</b></label>
      <input type="range" min="10" max="1000" step="10" value={students} onChange={(e) => setStudents(Number(e.target.value))} style={{ width: "100%", marginBottom: 16 }} />
      <label className="form-label">Your price per student per month (₹)</label>
      <input className="form-input" type="number" min={MIN} step="50" value={price} onChange={(e) => setPrice(e.target.value)} style={{ marginBottom: 18 }} />
      <div style={{ background: "var(--blue-light)", borderRadius: 12, padding: 16, textAlign: "center" }}>
        <div style={{ fontSize: 14, color: "var(--text2)" }}>You earn about</div>
        <div style={{ fontSize: 36, fontWeight: 900, color: "var(--blue)" }}>{inr(each * students)}<span style={{ fontSize: 16, fontWeight: 600 }}> / month</span></div>
        <div style={{ fontSize: 13, color: "var(--text2)" }}>{inr(each)} per student · ₹{p} − ₹{FEE} platform fee − ~2.36% gateway</div>
      </div>
    </div>
  );
}

const Section = ({ title, sub, children, tint }) => (
  <section style={{ padding: "48px 18px", background: tint ? "var(--gray)" : "#fff" }}>
    <div style={{ maxWidth: 1040, margin: "0 auto" }}>
      <h2 style={{ fontSize: 26, fontWeight: 900, textAlign: "center", marginBottom: 6 }}>{title}</h2>
      {sub && <p style={{ textAlign: "center", color: "var(--text2)", marginBottom: 26, fontSize: 15 }}>{sub}</p>}
      {children}
    </div>
  </section>
);
const Grid = ({ items }) => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
    {items.map(([icon, t, d]) => (
      <div key={t} className="card" style={{ padding: 18 }}>
        <div style={{ fontSize: 28 }}>{icon}</div>
        <div style={{ fontWeight: 800, margin: "6px 0 4px" }}>{t}</div>
        <div style={{ fontSize: 14, color: "var(--text2)" }}>{d}</div>
      </div>
    ))}
  </div>
);

export default function ConsoleLanding() {
  const name = platformName();
  let loggedIn = false;
  try { loggedIn = !!localStorage.getItem(PARTNER_TOKEN); } catch { /* ignore */ }
  return (
    <div style={{ background: "#fff" }}>
      <nav className="app-nav">
        <div className="nav-logo">{name}</div>
        <div className="nav-right">
          {loggedIn ? <Link to="/dashboard" className="btn btn-blue btn-sm">My dashboard</Link> : <>
            <Link to="/login" className="btn btn-outline btn-sm">Partner login</Link>
            <Link to="/apply" className="btn btn-blue btn-sm">Become a partner</Link>
          </>}
        </div>
      </nav>

      <header style={{ padding: "56px 18px 48px", background: "linear-gradient(160deg, var(--blue-light), #fff 70%)" }}>
        <div style={{ maxWidth: 820, margin: "0 auto", textAlign: "center" }}>
          <div className="chip chip-blue" style={{ marginBottom: 14 }}>For NEET YouTubers, Instagram pages & teachers</div>
          <h1 style={{ fontSize: "clamp(30px, 6vw, 48px)", fontWeight: 900, lineHeight: 1.15, marginBottom: 14 }}>
            Launch your own NEET test series — <span style={{ color: "var(--blue-mid)" }}>under your name</span>
          </h1>
          <p style={{ fontSize: 18, color: "var(--text2)", marginBottom: 24 }}>
            Your logo, your price, your students. We run the tests, analysis and payments. You earn every month — with zero tech work.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/apply" className="btn btn-blue" style={{ fontSize: 16, padding: "12px 24px" }}>Start free — live in 1 day</Link>
            <a href="#earn" className="btn btn-outline" style={{ fontSize: 16, padding: "12px 24px" }}>See what you'll earn</a>
          </div>
          <div style={{ display: "flex", gap: 18, justifyContent: "center", flexWrap: "wrap", marginTop: 22, fontSize: 14, color: "var(--text2)" }}>
            <span>✅ No setup fee</span><span>✅ 1,200+ tests ready</span><span>✅ Paid to your bank</span>
          </div>
        </div>
      </header>

      <Section title="Built for people students already trust" sub="If NEET aspirants follow you, they'll pay for practice that comes from you.">
        <Grid items={WHO} />
      </Section>

      <Section title="What your students get" sub="A complete NEET practice platform — shown only with your brand." tint>
        <Grid items={STUDENT} />
      </Section>

      <Section title="How it works" sub="From sign-up to your first paying student in a day.">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
          {STEPS.map(([t, d], i) => (
            <div key={t} className="card" style={{ padding: 18 }}>
              <div style={{ width: 34, height: 34, borderRadius: 17, background: "var(--blue-mid)", color: "#fff", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>{i + 1}</div>
              <div style={{ fontWeight: 800, marginBottom: 4 }}>{t}</div>
              <div style={{ fontSize: 14, color: "var(--text2)" }}>{d}</div>
            </div>
          ))}
        </div>
      </Section>

      <div id="earn">
        <Section title="What you can earn" sub={`You set the price. We keep a flat ₹${FEE} per active student per month — nothing else.`} tint>
          <Calculator />
        </Section>
      </div>

      <Section title="Your partner dashboard" sub="Everything you need to run your test series from your phone.">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 10, maxWidth: 820, margin: "0 auto" }}>
          {DASH.map((d) => <div key={d} style={{ fontSize: 15 }}>✅ {d}</div>)}
        </div>
      </Section>

      <Section title="Questions" tint>
        <div style={{ maxWidth: 760, margin: "0 auto", display: "grid", gap: 10 }}>
          {FAQ.map(([q, a]) => (
            <details key={q} className="card" style={{ padding: "14px 18px" }}>
              <summary style={{ fontWeight: 800, cursor: "pointer" }}>{q}</summary>
              <p style={{ marginTop: 8, color: "var(--text2)", fontSize: 15 }}>{a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section style={{ padding: "52px 18px", textAlign: "center", background: "var(--blue)", color: "#fff" }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>Your followers are already preparing for NEET.</h2>
        <p style={{ fontSize: 17, opacity: 0.9, marginBottom: 20 }}>Give them a test series with your name on it.</p>
        <Link to="/apply" className="btn" style={{ background: "#fff", color: "var(--blue)", fontSize: 16, padding: "12px 26px", fontWeight: 800 }}>Become a partner — it's free</Link>
      </section>

      <footer style={{ padding: 20, textAlign: "center", fontSize: 13, color: "var(--text3)" }}>
        © {new Date().getFullYear()} {name} · <Link to="/agreement" style={{ color: "var(--text3)" }}>Partner terms</Link> · <Link to="/login" style={{ color: "var(--text3)" }}>Partner login</Link>
        <LegalLinks style={{ marginTop: 10 }} />
      </footer>
    </div>
  );
}
