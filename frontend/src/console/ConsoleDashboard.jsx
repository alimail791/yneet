import { useEffect, useRef, useState } from "react";
import Papa from "papaparse";
import { QRCodeCanvas } from "qrcode.react";
import consoleApi, { PARTNER_TOKEN, errMsg } from "./consoleApi";
import { loadRazorpay } from "../portal/razorpay";

const inr = (n) => { const v = Number(n || 0); return `₹${v.toLocaleString("en-IN", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`; };
const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");
const wa = (phone, text) => `https://wa.me/91${String(phone || "").replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(text)}`;
const TABS = [["home", "Home"], ["students", "Students"], ["results", "Results"], ["money", "Earnings & payouts"], ["share", "Share kit"], ["settings", "Branding & settings"]];
const Tile = ({ label, value, sub }) => (
  <div className="card" style={{ padding: 14 }}>
    <div style={{ fontSize: 12, color: "var(--text2)" }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 800 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: "var(--text3)" }}>{sub}</div>}
  </div>
);
const DAY_MS = 86400000;
// What a student's plan looks like to the partner, in plain words.
function statusOf(s) {
  if (s.blocked) return { label: "Switched off by you", chip: "chip-red", key: "off" };
  if (s.active) return s.plan === "PARTNER_TRIAL"
    ? { label: `Free trial till ${fmt(s.endDate)}`, chip: "chip-blue", key: "trial" }
    : { label: `Paid till ${fmt(s.endDate)}`, chip: "chip-green", key: "paid" };
  if (!s.plan || s.plan === "NONE") return { label: "Never logged in", chip: "chip-amber", key: "new" };
  if (s.plan === "PARTNER_TRIAL") return { label: `Trial ended ${fmt(s.endDate)}`, chip: "chip-amber", key: "trialEnded" };
  return { label: `Plan ended ${fmt(s.endDate)}`, chip: "chip-amber", key: "planEnded" };
}
// Why this student needs a nudge now (null = no nudge needed), and the WhatsApp text in the partner's brand.
function nudgeFor(s, p) {
  if (s.blocked) return null;
  const first = (s.name || "").split(" ")[0];
  const link = p.portalUrl;
  const st = statusOf(s);
  const left = s.endDate ? new Date(s.endDate) - Date.now() : 0;
  const dayDiff = s.endDate ? Math.round((new Date(s.endDate).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / DAY_MS) : 0;
  const when = dayDiff <= 0 ? "today" : dayDiff === 1 ? "tomorrow" : `on ${fmt(s.endDate)}`;
  const price = `₹${p.studentPrice}/month`;
  if (st.key === "new") return { why: "Never logged in", text: `Hi ${first}, your ${p.brandName} NEET test series login is ready 🎯\n\nLog in with your mobile number${p.trialDays > 0 ? ` and your ${p.trialDays}-day free trial starts right away` : ""}:\n${link}\n\nForgot your password? Just reply here.` };
  if (st.key === "trial" && left < 2 * DAY_MS) return { why: `Trial ends ${when}`, text: `Hi ${first}, your free ${p.brandName} trial ends ${when} ⏳${s.tests === 0 ? "\n\nYou haven't taken a test yet — try one full mock now and see your All-India style rank." : `\n\nYou've taken ${s.tests} test${s.tests > 1 ? "s" : ""} so far — keep the streak going!`}\n\nContinue for just ${price}:\n${link}` };
  if (st.key === "trial" && s.tests === 0) return { why: "On trial, no test yet", text: `Hi ${first}, your free ${p.brandName} NEET tests are waiting 🎯 Your trial ends ${when}.\n\nStart with a 15-minute chapter test today:\n${link}` };
  if ((st.key === "trialEnded" || st.key === "planEnded") && -left < 14 * DAY_MS) return { why: st.label, text: `Hi ${first}, your ${p.brandName} ${st.key === "trialEnded" ? "free trial" : "plan"} has ended. NEET is close — keep practising with full mocks, chapter tests and PYQs for just ${price}:\n${link}` };
  return null;
}

function downloadCsv(name, rows) {
  const blob = new Blob([Papa.unparse(rows)], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function ConsoleDashboard() {
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState("home");
  const [error, setError] = useState(null);
  const reload = () => consoleApi.get("/partner/me").then((r) => setMe(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => { reload(); }, []);
  const logout = () => { localStorage.removeItem(PARTNER_TOKEN); window.location.href = "/login"; };

  if (error) return <div className="loading-screen"><p>{error}</p></div>;
  if (!me) return <div className="loading-screen"><div className="spinner" /></div>;
  const p = me.partner;
  const live = p.status === "approved";
  const tabs = live ? TABS : TABS.filter(([k]) => k === "settings" || k === "home");

  return (
    <div>
      <nav className="app-nav">
        <div className="nav-logo">{p.platformName}</div>
        <div className="nav-tabs">{tabs.map(([k, l]) => <button key={k} className={`nav-tab${tab === k ? " active" : ""}`} onClick={() => setTab(k)}>{l}</button>)}</div>
        <div className="nav-right"><span style={{ fontSize: 13, color: "var(--text2)" }}>{p.brandName}</span><button className="btn btn-outline btn-sm" onClick={logout}>Logout</button></div>
      </nav>
      {me.impersonated && <div style={{ background: "#fef3c7", padding: 8, textAlign: "center", fontSize: 13 }}>Support view (admin) — changes are saved to this partner's account.</div>}
      <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "10px 14px 0" }} className="console-mobile-tabs">
        {tabs.map(([k, l]) => <button key={k} className={`btn btn-sm ${tab === k ? "btn-blue" : "btn-outline"}`} onClick={() => setTab(k)} style={{ whiteSpace: "nowrap" }}>{l}</button>)}
      </div>
      <div className="page-content">
        {!live && (
          <div className="card mb-4" style={{ borderLeft: "4px solid var(--amber)" }}>
            <b>{p.status === "suspended" ? "Your account is suspended." : "Your account is waiting for approval."}</b>{" "}
            {p.status !== "suspended" && "We usually approve within 24 hours and will message you on WhatsApp. Meanwhile, set up your logo, colours, price and payout details below."}
          </div>
        )}
        {tab === "home" && (live ? <Home p={p} go={setTab} /> : <Settings p={p} onSaved={reload} />)}
        {tab === "students" && <Students p={p} />}
        {tab === "results" && <Results />}
        {tab === "money" && <Money p={p} />}
        {tab === "share" && <Share p={p} />}
        {tab === "settings" && <Settings p={p} onSaved={reload} />}
      </div>
    </div>
  );
}

function Home({ p, go }) {
  const [s, setS] = useState(null);
  useEffect(() => { consoleApi.get("/partner/summary").then((r) => setS(r.data.summary)).catch(() => {}); }, []);
  if (!s) return <div className="spinner" />;
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Hi {p.name.split(" ")[0]} 👋</h1>
      <p style={{ color: "var(--text2)", marginBottom: 16 }}>Your portal: <a href={p.portalUrl} target="_blank" rel="noreferrer" style={{ color: "var(--blue-mid)", fontWeight: 700 }}>{p.portalUrl}</a></p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: 16 }}>
        <Tile label="Active logins" value={s.activeLogins} sub={`${s.students} students in total`} />
        <Tile label="New this month" value={s.newThisMonth} />
        <Tile label="Expiring in 7 days" value={s.expiringIn7Days} />
        <Tile label="Your earnings this month" value={inr(s.earningsThisMonth)} />
        {s.payoutMode === "weekly" && <Tile label="To be paid" value={inr(s.unsettled + s.pendingPayout)} sub={`Next payout prepared ${fmt(s.nextPayoutDate)}`} />}
        {s.payoutMode === "split" && <Tile label="Payouts" value="Automatic" sub={p.routeReady ? "Sent to your bank after each payment" : "Being set up — paid weekly till then"} />}
        <Tile label="Prepaid credits" value={s.credits} sub="login-months" />
        <Tile label="Paid out so far" value={inr(s.paidOut)} />
      </div>
      <div className="card">
        <b>Grow faster:</b> share your portal link and QR in every video, post and group. <button className="btn btn-blue btn-sm" style={{ marginLeft: 8 }} onClick={() => go("share")}>Open share kit</button>
      </div>
    </div>
  );
}

function Students({ p }) {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [flags, setFlags] = useState([]);
  const [dups, setDups] = useState([]);
  const [credits, setCredits] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", classLevel: "12th", months: 0 });
  const [view, setView] = useState(null); // student results
  const fileRef = useRef();
  const load = () => {
    consoleApi.get("/partner/students", { params: { q, status } }).then((r) => setRows(r.data.students)).catch(() => {});
    consoleApi.get("/partner/flags").then((r) => { setFlags(r.data.flags); setDups(r.data.duplicates || []); }).catch(() => {});
    consoleApi.get("/partner/summary").then((r) => setCredits(r.data.summary.credits)).catch(() => {});
  };
  useEffect(() => { load(); }, [status]);

  const sendLogin = (s, password) => window.open(wa(s.phone, `Hi ${s.name.split(" ")[0]}, your ${p.brandName} NEET test series login:\n\nLink: ${p.portalUrl}\nMobile: ${s.phone}\nPassword: ${password}\n\nChange your password after logging in.`), "_blank", "noopener");
  const add = async (e) => {
    e.preventDefault();
    try {
      const { data } = await consoleApi.post("/partner/students", form);
      if (data.activation && !data.activation.ok) alert(`Student added, but not activated: ${data.activation.message}`);
      const extra = data.trialDays ? `\nTheir ${data.trialDays}-day free trial starts when they first log in.` : "";
      if (window.confirm(`Added ${data.student.name}. Password: ${data.password}${extra}\n\nSend the login on WhatsApp now?`)) sendLogin(data.student, data.password);
      setForm({ name: "", phone: "", classLevel: "12th", months: 0 }); load();
    } catch (err) { alert(errMsg(err)); }
  };
  const bulk = (file) => Papa.parse(file, {
    header: true, skipEmptyLines: true,
    complete: async (res) => {
      const rowsIn = res.data.map((r) => { const k = Object.fromEntries(Object.entries(r).map(([a, b]) => [a.trim().toLowerCase(), String(b || "").trim()])); return { name: k.name, phone: k.phone || k.mobile || k.whatsapp, class: k.class, password: k.password }; });
      try {
        const { data } = await consoleApi.post("/partner/students/bulk", { rows: rowsIn });
        if (data.added.length) downloadCsv("new-student-logins.csv", data.added.map((a) => ({ ...a, link: p.portalUrl })));
        alert(`Added ${data.added.length} student(s). Their logins were downloaded as a CSV.${data.errors.length ? `\n\nSkipped ${data.errors.length}:\n${data.errors.slice(0, 10).join("\n")}` : ""}`);
        load();
      } catch (err) { alert(errMsg(err)); }
    },
  });
  const act = async (s, what) => {
    try {
      if (what === "activate") {
        const m = window.prompt(`Activate ${s.name} for how many months? (uses that many credits; you have ${credits})`, "1");
        if (!m) return;
        const { data } = await consoleApi.post(`/partner/students/${s.id}/activate`, { months: Number(m) });
        alert(`Active till ${fmt(data.endDate)}. Credits left: ${data.creditsLeft}`);
      } else if (what === "trial") {
        const { data } = await consoleApi.post(`/partner/students/${s.id}/trial`);
        alert(`Free trial on till ${new Date(data.endDate).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}.`);
      } else if (what === "reset") {
        if (!window.confirm(`Reset ${s.name}'s password? They will be logged out everywhere.`)) return;
        const { data } = await consoleApi.post(`/partner/students/${s.id}/reset-password`);
        if (window.confirm(`New password: ${data.password}\n\nSend it on WhatsApp?`)) sendLogin(s, data.password);
      } else if (what === "device") {
        if (!window.confirm(`Reset ${s.name}'s phone? Do this only if they changed phone. Their old phone is logged out and the next phone they log in on becomes their only phone.`)) return;
        await consoleApi.post(`/partner/students/${s.id}/reset-device`);
        alert("Done. They can now log in on their new phone.");
      } else if (what === "block") {
        if (!window.confirm(s.blocked ? `Switch ${s.name}'s login back on?` : `Switch off ${s.name}'s login?`)) return;
        await consoleApi.post(`/partner/students/${s.id}/block`, { blocked: !s.blocked });
      } else if (what === "results") {
        const { data } = await consoleApi.get(`/partner/students/${s.id}/results`);
        setView(data); return;
      }
      load();
    } catch (err) { alert(errMsg(err)); }
  };
  const buyCredits = async () => {
    const n = Number(window.prompt(`How many login-months to buy? (₹${p.platformFee} each, minimum 5)`, "20"));
    if (!n) return;
    try {
      if (!(await loadRazorpay())) throw new Error("Could not load payment page");
      const { data: o } = await consoleApi.post("/partner/credits/checkout", { logins: n });
      new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: o.currency, order_id: o.orderId, name: o.name, description: `${o.logins} login-months`, prefill: o.prefill,
        handler: async (resp) => { try { const { data } = await consoleApi.post("/partner/credits/verify", resp); alert(`Done. You now have ${data.credits} credits.`); load(); } catch (e) { alert(errMsg(e, "Payment received; credits will appear shortly.")); } },
      }).open();
    } catch (err) { alert(errMsg(err, err.message)); }
  };

  return (
    <div>
      {view && (
        <div onClick={() => setView(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} className="card" style={{ maxWidth: 640, width: "100%", maxHeight: "80vh", overflowY: "auto" }}>
            <h3 style={{ fontWeight: 800 }}>{view.student.name} · {view.student.phone}</h3>
            {view.attempts.length === 0 ? <p>No tests yet.</p> : (
              <table style={{ width: "100%", fontSize: 13 }}><tbody>
                {view.attempts.map((a) => <tr key={a.id} style={{ borderTop: "1px solid var(--gray3)" }}><td style={{ padding: 4 }}>{fmt(a.submittedAt)}</td><td>{a.mockTest?.title}</td><td><b>{a.score}</b>/{a.totalMarks}</td><td>{Math.round(a.accuracy)}%</td><td>P {a.physicsScore} · C {a.chemScore} · B {a.bioScore}</td></tr>)}
              </tbody></table>
            )}
            <button className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={() => setView(null)}>Close</button>
          </div>
        </div>
      )}
      {flags.length > 0 && (
        <div className="card mb-4" style={{ borderLeft: "4px solid var(--red)" }}>
          <b>Used on several devices before the one-phone rule</b> (this week): {flags.map((f) => `${f.name} (${f.devices})`).join(", ")}. They now stay on their latest phone only. Reset their password if the login was shared.
        </div>
      )}
      {dups.length > 0 && (
        <div className="card mb-4" style={{ borderLeft: "4px solid var(--amber)" }}>
          <b>Possible duplicate accounts</b> — same phone or browser used for more than one account, often to get another free trial:
          <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 14 }}>
            {dups.map((g) => <li key={g[0].id}>{g.map((u) => `${u.name} (${u.phone}, joined ${fmt(u.joinedAt)})`).join(" ↔ ")}</li>)}
          </ul>
          <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 6 }}>New accounts on a device that already had a free trial now start without one. Switch off the extra account if it's the same student.</div>
        </div>
      )}
      {rows && (() => {
        const todo = rows.map((s) => ({ s, n: nudgeFor(s, p) })).filter((x) => x.n);
        if (!todo.length) return null;
        return (
          <div className="card mb-4" style={{ borderLeft: "4px solid var(--blue-mid)" }}>
            <b>Follow up today ({todo.length})</b>
            <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Students who haven't started, haven't taken a test, or whose trial is ending. Tap to send a ready message from your WhatsApp.</div>
            {todo.slice(0, 30).map(({ s, n }) => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderTop: "1px solid var(--gray3)" }}>
                <div style={{ flex: 1, minWidth: 0 }}><b>{s.name}</b><div style={{ fontSize: 12, color: "var(--text2)" }}>{n.why}</div></div>
                <a className="btn btn-sm" style={{ background: "#25D366", color: "#fff", whiteSpace: "nowrap" }} href={wa(s.phone, n.text)} target="_blank" rel="noreferrer">WhatsApp</a>
              </div>
            ))}
          </div>
        );
      })()}
      <form onSubmit={add} className="card mb-4" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={{ flex: "2 1 160px" }}><label className="form-label">Student name</label><input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
        <div style={{ flex: "1 1 130px" }}><label className="form-label">Mobile</label><input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="numeric" required /></div>
        <div style={{ flex: "1 1 110px" }}><label className="form-label">Class</label><select className="form-input" value={form.classLevel} onChange={(e) => setForm({ ...form, classLevel: e.target.value })}>{["11th", "12th", "Dropper", "10th", "9th"].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div style={{ flex: "1 1 130px" }}><label className="form-label">Activate now (credits)</label><select className="form-input" value={form.months} onChange={(e) => setForm({ ...form, months: Number(e.target.value) })}><option value={0}>{p.trialDays > 0 ? `No — free trial (${p.trialDays} day${p.trialDays > 1 ? "s" : ""}), then student pays` : "No — student pays"}</option>{[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month(s)</option>)}</select></div>
        <button className="btn btn-blue">Add student</button>
        <button type="button" className="btn btn-outline" onClick={() => fileRef.current.click()}>Upload CSV</button>
        <input ref={fileRef} type="file" accept=".csv" style={{ display: "none" }} onChange={(e) => e.target.files[0] && bulk(e.target.files[0])} />
        <span style={{ fontSize: 12, color: "var(--text3)", width: "100%" }}>CSV columns: name, phone, class (optional: password). Credits: <b>{credits ?? "…"}</b> <button type="button" className="btn btn-outline btn-sm" onClick={buyCredits}>Buy credits</button></span>
      </form>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        <input className="form-input" style={{ flex: 1, minWidth: 160 }} placeholder="Search name or mobile" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        <select className="form-input" style={{ width: 140 }} value={status} onChange={(e) => setStatus(e.target.value)}>{[["all", "All"], ["active", "Active"], ["expired", "Trial / plan ended"], ["blocked", "Switched off"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className="btn btn-outline" onClick={load}>Search</button>
        {rows?.length > 0 && <button className="btn btn-outline" onClick={() => downloadCsv("students.csv", rows.map((r) => ({ name: r.name, phone: r.phone, class: r.class, active: r.active ? "yes" : "no", activeTill: r.endDate ? fmt(r.endDate) : "", tests: r.tests, avgAccuracy: r.avgAccuracy ?? "", joined: fmt(r.joinedAt) })))}>Export</button>}
      </div>
      {!rows ? <div className="spinner" /> : rows.length === 0 ? <p style={{ color: "var(--text2)" }}>No students yet. Share your portal link, or add students above.</p> : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 340px), 1fr))", gap: 10 }}>
          {rows.map((s) => {
            const st = statusOf(s);
            const n = nudgeFor(s, p);
            return (
              <div key={s.id} className="card" style={{ padding: 12, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800 }}>{s.name} <span style={{ fontWeight: 400, color: "var(--text2)", fontSize: 13 }}>· {s.class}</span></div>
                    <a href={wa(s.phone, "")} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>{s.phone}</a>
                    {s.devices7d > 3 && <span className="chip chip-red" style={{ marginLeft: 6 }}>{s.devices7d} devices</span>}
                  </div>
                  <span className={`chip ${st.chip}`} style={{ whiteSpace: "nowrap" }}>{st.label}</span>
                </div>
                <div style={{ display: "flex", gap: 14, fontSize: 13, color: "var(--text2)", margin: "8px 0" }}>
                  <span>Tests: <b style={{ color: "var(--text)" }}>{s.tests}</b>{s.avgAccuracy != null && <> · {s.avgAccuracy}%</>}</span>
                  <span>Joined {fmt(s.joinedAt)}</span>
                  <span>Last active {fmt(s.lastActive)}</span>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {n && <a className="btn btn-sm" style={{ background: "#25D366", color: "#fff" }} href={wa(s.phone, n.text)} target="_blank" rel="noreferrer">Remind</a>}
                  <button className="btn btn-outline btn-sm" onClick={() => act(s, "results")}>Results</button>
                  <button className="btn btn-outline btn-sm" onClick={() => act(s, "activate")}>Activate</button>
                  {p.trialDays > 0 && s.plan === "NONE" && <button className="btn btn-outline btn-sm" onClick={() => act(s, "trial")}>Free trial</button>}
                  <button className="btn btn-outline btn-sm" onClick={() => act(s, "reset")}>Reset password</button>
                  <button className="btn btn-outline btn-sm" onClick={() => act(s, "device")}>Reset phone</button>
                  <button className="btn btn-outline btn-sm" onClick={() => act(s, "block")}>{s.blocked ? "Switch on" : "Switch off"}</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Results() {
  const [d, setD] = useState(null);
  useEffect(() => { consoleApi.get("/partner/results").then((r) => setD(r.data)).catch(() => {}); }, []);
  if (!d) return <div className="spinner" />;
  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>Rank list (last {d.periodDays} days)</h2>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 12 }}>{d.testsTaken} tests taken. Weakest subject across your students: {Object.entries(d.weakSubjects).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s} (${n})`).join(" · ") || "not enough full mocks yet"}</p>
      {d.rankList.length === 0 ? <p>No tests taken yet.</p> : (
        <div className="card" style={{ overflowX: "auto" }}>
          <button className="btn btn-outline btn-sm" style={{ marginBottom: 8 }} onClick={() => downloadCsv("rank-list.csv", d.rankList.map((r, i) => ({ rank: i + 1, name: r.name, phone: r.phone, tests: r.tests, avgAccuracy: r.avgAccuracy, fullMocks: r.fullMocks, avgMockScore: r.avgMockScore ?? "", bestMockScore: r.bestMockScore ?? "", weakestSubject: r.weakestSubject || "" })))}>Export to Excel (CSV)</button>
          <table style={{ width: "100%", fontSize: 13 }}>
            <thead><tr style={{ textAlign: "left", color: "var(--text2)" }}><th>#</th><th>Student</th><th>Tests</th><th>Accuracy</th><th>Avg mock /720</th><th>Best</th><th>Weakest</th></tr></thead>
            <tbody>{d.rankList.map((r, i) => (
              <tr key={r.id} style={{ borderTop: "1px solid var(--gray3)" }}><td style={{ padding: 6 }}>{i + 1}</td><td>{r.name}<br /><span style={{ color: "var(--text3)" }}>{r.phone}</span></td><td>{r.tests}</td><td>{r.avgAccuracy}%</td><td>{r.avgMockScore ?? "—"}</td><td>{r.bestMockScore ?? "—"}</td><td>{r.weakestSubject || "—"}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Money({ p }) {
  const [pays, setPays] = useState(null);
  const [payouts, setPayouts] = useState([]);
  useEffect(() => {
    consoleApi.get("/partner/earnings").then((r) => setPays(r.data.payments)).catch(() => {});
    consoleApi.get("/partner/payouts").then((r) => setPayouts(r.data.payouts)).catch(() => {});
  }, []);
  return (
    <div>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 12 }}>
        Payout mode: <b>{p.payoutMode === "split" ? "automatic split" : p.payoutMode === "weekly" ? "weekly (prepared every Monday)" : "prepaid credits"}</b>. Platform fee ₹{p.platformFee} per login per month; gateway charges are taken from your share.
      </p>
      {p.payoutMode !== "split" && (
        <div className="card mb-4">
          <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Payouts</h2>
          {payouts.length === 0 ? <p style={{ color: "var(--text2)" }}>No payouts yet.</p> : (
            <table style={{ width: "100%", fontSize: 13 }}><tbody>
              {payouts.map((x) => <tr key={x.id} style={{ borderTop: "1px solid var(--gray3)" }}><td style={{ padding: 6 }}>{fmt(x.periodStart)} – {fmt(x.periodEnd)}</td><td><b>{inr(x.amount)}</b></td><td>{x.status === "paid" ? <span className="chip chip-green">paid {fmt(x.paidAt)} · UTR {x.reference}</span> : <span className="chip chip-amber">being paid</span>}</td></tr>)}
            </tbody></table>
          )}
        </div>
      )}
      <div className="card" style={{ overflowX: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", marginBottom: 8 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, marginRight: "auto" }}>Payments</h2>
          {pays?.length > 0 && <button className="btn btn-outline btn-sm" onClick={() => downloadCsv("payments.csv", pays.map((x) => ({ date: fmt(x.paidAt), type: x.kind, student: x.student?.name || "", phone: x.student?.phone || "", months: x.months, amount: x.amount, platformFee: x.platformFee, gatewayFee: x.gatewayFee, yourShare: x.partnerShare, status: x.status })))}>Export</button>}
        </div>
        {!pays ? <div className="spinner" /> : pays.length === 0 ? <p style={{ color: "var(--text2)" }}>No payments yet.</p> : (
          <table style={{ width: "100%", fontSize: 13 }}>
            <thead><tr style={{ textAlign: "left", color: "var(--text2)" }}><th>Date</th><th>Student</th><th>Paid</th><th>Platform fee</th><th>Gateway</th><th>Your share</th><th></th></tr></thead>
            <tbody>{pays.map((x) => (
              <tr key={x.id} style={{ borderTop: "1px solid var(--gray3)" }}>
                <td style={{ padding: 6 }}>{fmt(x.paidAt)}</td>
                <td>{x.kind === "credits" ? `Credits · ${x.months} logins` : <>{x.student?.name || "—"} · {x.months} mo</>}</td>
                <td>{inr(x.amount)}</td><td>{inr(x.platformFee)}</td><td>{inr(x.gatewayFee)}</td><td><b>{inr(x.partnerShare)}</b></td>
                <td>{x.status === "refunded" ? <span className="chip chip-red">refunded</span> : x.payoutMode === "split" ? <span className="chip chip-green">{x.transferStatus === "processed" ? "sent to bank" : x.transferStatus === "failed" ? "moved to weekly payout" : "on hold, then auto-sent"}</span> : null}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function Share({ p }) {
  const qrRef = useRef();
  const msg = `🎯 NEET aspirants! Join my NEET Mock Test Series — full-length NEET mocks, chapter tests, PYQs and detailed analysis with All-India style ranking.\n\nOnly ₹${p.studentPrice}/month.\n👉 ${p.portalUrl}`;
  const insta = `Practice like the real NEET 🎯\nFull mocks · chapter tests · PYQs · rank analysis\nJoin ${p.brandName} Test Series — link in bio 👆\n${p.portalUrl}\n#NEET #NEET2026 #NEETPreparation #MockTest`;
  const copy = (t) => navigator.clipboard?.writeText(t).then(() => alert("Copied!"), () => window.prompt("Copy this:", t));
  const poster = () => {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const x = c.getContext("2d");
    x.fillStyle = p.primaryColor || "#2563eb"; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#fff"; x.textAlign = "center";
    x.font = "800 76px Arial"; x.fillText(p.brandName.slice(0, 26), 540, 170);
    x.font = "700 60px Arial"; x.fillText("NEET Mock Test Series", 540, 270);
    x.font = "400 40px Arial";
    ["✓ Full-length NEET mock tests", "✓ Chapter tests & PYQs", "✓ Rank & weak-area analysis", "✓ Daily quiz & practice"].forEach((t, i) => x.fillText(t, 540, 380 + i * 62));
    x.font = "800 72px Arial"; x.fillText(`₹${p.studentPrice} / month`, 540, 690);
    x.fillStyle = "#fff"; x.fillRect(340, 760, 400, 400);
    const q = qrRef.current?.querySelector("canvas");
    if (q) x.drawImage(q, 360, 780, 360, 360);
    x.font = "600 34px Arial"; x.fillText("Scan to join", 540, 1215);
    x.font = "400 32px Arial"; x.fillText(p.portalUrl.replace(/^https?:\/\//, ""), 540, 1270);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `${p.slug}-poster.png`; a.click();
  };
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="card" style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div ref={qrRef}><QRCodeCanvas value={p.portalUrl.startsWith("http") ? p.portalUrl : window.location.origin + p.portalUrl} size={180} includeMargin /></div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ fontSize: 13, color: "var(--text2)" }}>Your portal link</div>
          <div style={{ fontSize: 18, fontWeight: 800, wordBreak: "break-all", marginBottom: 10 }}>{p.portalUrl}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="btn btn-blue btn-sm" onClick={() => copy(p.portalUrl)}>Copy link</button>
            <button className="btn btn-outline btn-sm" onClick={poster}>Download poster</button>
          </div>
        </div>
      </div>
      <div className="card"><b>WhatsApp / Telegram message</b><pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, margin: "8px 0" }}>{msg}</pre>
        <button className="btn btn-outline btn-sm" onClick={() => copy(msg)}>Copy</button>{" "}
        <a className="btn btn-sm" style={{ background: "#25D366", color: "#fff" }} href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a></div>
      <div className="card"><b>Instagram / YouTube caption</b><pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, margin: "8px 0" }}>{insta}</pre>
        <button className="btn btn-outline btn-sm" onClick={() => copy(insta)}>Copy</button></div>
    </div>
  );
}

function Settings({ p, onSaved }) {
  const [f, setF] = useState({
    brandName: p.brandName, logoUrl: p.logoUrl || "", primaryColor: p.primaryColor, supportWhatsapp: p.supportWhatsapp || "", supportEmail: p.supportEmail || "",
    about: p.about || "", refundPolicy: p.refundPolicy || "", footerText: p.footerText || "", studentPrice: p.studentPrice, trialDays: p.trialDays,
    payoutMode: p.payoutMode, upiId: p.upiId || "", pan: p.pan || "", bankAccountName: p.bankAccountName || "", bankAccountNo: p.bankAccountNo || "", bankIfsc: p.bankIfsc || "",
  });
  const [domain, setDomain] = useState(p.customDomain || "");
  const [pw, setPw] = useState({ current: "", password: "", confirm: "" });
  const changePassword = async () => {
    if (pw.password !== pw.confirm) return alert("New passwords don't match.");
    try {
      const { data } = await consoleApi.post("/partner/change-password", { current: pw.current, password: pw.password });
      localStorage.setItem(PARTNER_TOKEN, data.token);
      setPw({ current: "", password: "", confirm: "" });
      alert("Password changed.");
    } catch (e) { alert(errMsg(e)); }
  };
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    setBusy(true);
    try { await consoleApi.put("/partner/me", f); await onSaved(); alert("Saved."); } catch (e) { alert(errMsg(e)); }
    setBusy(false);
  };
  const logo = (file) => {
    if (!file) return;
    if (file.size > 300 * 1024) return alert("Logo must be under 300 KB. Try a smaller PNG or JPG.");
    const r = new FileReader(); r.onload = () => setF((x) => ({ ...x, logoUrl: r.result })); r.readAsDataURL(file);
  };
  const saveDomain = async () => {
    try { await consoleApi.put("/partner/domain", { customDomain: domain }); await onSaved(); alert(domain ? "Saved. Now add the CNAME record and press Verify." : "Removed."); } catch (e) { alert(errMsg(e)); }
  };
  const verifyDomain = async () => {
    try { const { data } = await consoleApi.post("/partner/domain/verify"); await onSaved(); alert(data.message); } catch (e) { alert(errMsg(e)); }
  };
  const shareEach = Math.max(0, f.studentPrice - p.platformFee - Math.round(f.studentPrice * 0.0236));
  const field = (label, k, props = {}) => <div className="form-group"><label className="form-label">{label}</label><input className="form-input" value={f[k]} onChange={set(k)} {...props} /></div>;

  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 760 }}>
      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 10 }}>Branding</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Brand name (what students see)", "brandName")}
          <div className="form-group"><label className="form-label">Main colour</label><div style={{ display: "flex", gap: 8 }}><input type="color" value={f.primaryColor} onChange={set("primaryColor")} style={{ width: 48, height: 40, border: "none" }} /><input className="form-input" value={f.primaryColor} onChange={set("primaryColor")} /></div></div>
        </div>
        <div className="form-group"><label className="form-label">Logo (square PNG/JPG under 300 KB)</label>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>{f.logoUrl && <img src={f.logoUrl} alt="" style={{ height: 48, width: 48, objectFit: "contain", borderRadius: 8, border: "1px solid var(--gray3)" }} />}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => logo(e.target.files[0])} />{f.logoUrl && <button className="btn btn-outline btn-sm" onClick={() => setF({ ...f, logoUrl: "" })}>Remove</button>}</div></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("Support WhatsApp", "supportWhatsapp", { inputMode: "numeric" })}
          {field("Support email", "supportEmail", { type: "email" })}
        </div>
        <div className="form-group"><label className="form-label">About (shown on your Support page)</label><textarea className="form-input" rows={3} value={f.about} onChange={set("about")} /></div>
        <div className="form-group"><label className="form-label">Refund policy</label><textarea className="form-input" rows={3} value={f.refundPolicy} onChange={set("refundPolicy")} placeholder="e.g. Full refund within 7 days of payment if no test has been attempted." /></div>
        {field("Footer text", "footerText", { placeholder: "© 2026 Dr Raj NEET Academy" })}
      </div>

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 10 }}>Price</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field(`Price per student per month (₹, min ₹${Math.max(p.minPrice, p.platformFee + 50)})`, "studentPrice", { type: "number", min: Math.max(p.minPrice, p.platformFee + 50) })}
          <div className="form-group"><label className="form-label">Free trial (starts at a student's first login)</label><select className="form-input" value={f.trialDays} onChange={set("trialDays")}>{[0, 1, 2, 3, 5, 7].map((d) => <option key={d} value={d}>{d === 0 ? "No trial" : `${d} day${d > 1 ? "s" : ""}`}</option>)}</select></div>
        </div>
        <p style={{ fontSize: 13, color: "var(--text2)" }}>You get about <b>{inr(shareEach)}</b> per student per month (₹{f.studentPrice} − ₹{p.platformFee} platform fee − ~2.36% gateway charges).</p>
      </div>

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 10 }}>How you get paid</h2>
        {[["split", "Automatic split (recommended)", "Your share goes straight to your bank account a few days after each payment. Needs a one-time bank/KYC check."],
          ["weekly", "Weekly payout", "We pay everything you earned last week by UPI/bank every Monday."],
          ["credits", "Prepaid credits", `You buy logins in advance at ₹${p.platformFee} each and collect from students yourself. Student payments on the portal are switched off.`]].map(([v, l, d]) => (
          <label key={v} style={{ display: "flex", gap: 10, marginBottom: 10, cursor: "pointer" }}>
            <input type="radio" name="mode" checked={f.payoutMode === v} onChange={() => setF({ ...f, payoutMode: v })} style={{ marginTop: 5 }} />
            <span><b>{l}</b>{v === "split" && f.payoutMode === "split" && !p.routeReady && <span className="chip chip-amber" style={{ marginLeft: 6 }}>being set up — weekly till then</span>}<br /><span style={{ fontSize: 13, color: "var(--text2)" }}>{d}</span></span>
          </label>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {field("UPI ID", "upiId", { placeholder: "name@okaxis" })}
          {field("PAN", "pan", { placeholder: "ABCDE1234F" })}
          {field("Bank account name", "bankAccountName")}
          {field("Bank account number", "bankAccountNo", { inputMode: "numeric" })}
          {field("IFSC", "bankIfsc")}
        </div>
      </div>
      <button className="btn btn-blue" onClick={save} disabled={busy}>{busy ? "Saving..." : "Save settings"}</button>

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>Login & password</h2>
        <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 10 }}>Log in with <b>{p.email}</b> or your WhatsApp number <b>{p.phone}</b>.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 10 }}>
          <input className="form-input" type="password" placeholder="Current password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          <input className="form-input" type="password" placeholder="New password (8+)" autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} />
          <input className="form-input" type="password" placeholder="Confirm new password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
        </div>
        <button className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={changePassword}>Change password</button>
      </div>

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>Your own domain (optional)</h2>
        <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 10 }}>Your portal already works at <b>{p.portalUrl}</b>. To use your own address (e.g. test.yourchannel.com), add a <b>CNAME</b> record in your domain's DNS pointing to <b>{p.cnameTarget || "—"}</b>, then press Verify.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input className="form-input" style={{ flex: 1, minWidth: 200 }} value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="test.yourchannel.com" />
          <button className="btn btn-outline" onClick={saveDomain}>Save</button>
          {p.customDomain && <button className="btn btn-blue" onClick={verifyDomain}>{p.domainVerified ? "Verified ✅" : "Verify"}</button>}
        </div>
      </div>
    </div>
  );
}
