import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { isPortal } from "../utils/brand";

const PAGE_SIZE = 24;

export default function MockPage() {
  const [tests, setTests] = useState([]);
  // ?filter=phy|chem|bio|full|… opens on that tab (links from the test analysis plan).
  const [filter, setFilter] = useState(() => new URLSearchParams(window.location.search).get("filter") || "all");
  const [search, setSearch] = useState("");
  const [chSubject, setChSubject] = useState("all"); // Chapter Tests sub-filter
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(true);
  // Free tier (trial over, Class 9+): { types, perDay, usedToday } — null with a plan.
  const [free, setFree] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    api.get("/mock").then(r => { setTests(r.data.tests || []); setFree(r.data.free || null); }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const freeLocked = (t) => !!free && !free.types.includes(t.type);

  // Reset pagination whenever the visible set changes shape.
  useEffect(() => { setVisible(PAGE_SIZE); }, [filter, search, chSubject]);

  const startTest = async (testId) => {
    try {
      const { data } = await api.post(`/mock/${testId}/start`);
      navigate(`/mock/${data.attempt.id}/start`, { state: { attempt: data.attempt, questions: data.questions, test: data.test } });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to start test";
      if (err.response?.data?.code === "free_limit") {
        if (isPortal()) { navigate("/pricing"); return; }
        if (window.confirm(`${msg}\n\nOpen Refer & Earn now?`)) navigate("/referral");
        return;
      }
      alert(msg);
    }
  };

  const typeColor = { full: "var(--blue-mid)", half: "var(--purple)", subject: "var(--amber)", daily: "var(--green)", chapter: "var(--green)" };
  const typeLabel = (t) =>
    t.type === "full" ? "Full Length" :
    t.type === "half" ? "Half Length" :
    t.type === "daily" ? "Daily Practice" :
    t.type === "subject" ? `${t.subject} · Subject` :
    t.type === "chapter" ? `${t.subject} · Chapter Test` : t.type;

  const fullTests = tests.filter(t => t.type === "full");
  const halfTests = tests.filter(t => t.type === "half");
  const subjectTests = tests.filter(t => t.type === "subject");
  const dailyTests = tests.filter(t => t.type === "daily");
  const chapterTests = tests.filter(t => t.type === "chapter");
  const completedFull = fullTests.filter(t => t.lastAttempt?.status === "submitted").length;

  const filtered = useMemo(() => tests.filter(t => {
    if (search.trim() && !t.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
    switch (filter) {
      case "full": return t.type === "full";
      case "half": return t.type === "half";
      case "daily": return t.type === "daily";
      case "chapter": return t.type === "chapter" && (chSubject === "all" || t.subject === chSubject);
      case "phy": return t.type === "subject" && t.subject === "Physics";
      case "chem": return t.type === "subject" && t.subject === "Chemistry";
      case "bio": return t.type === "subject" && t.subject === "Biology";
      default: return t.type !== "chapter"; // chapter tests live under their own tab
    }
  }), [tests, filter, search, chSubject]);

  const visibleTests = filtered.slice(0, visible);

  // Brand-new students (no test finished yet) get one short starter test up
  // front: a Daily Practice, else a Chapter Test, else the shortest test.
  const isNew = user?.role !== "admin" && (user?.submittedAttempts === 0 || new URLSearchParams(window.location.search).get("starter") === "1")
    && !tests.some(t => t.lastAttempt?.status === "submitted");
  const starter = isNew ? (
    dailyTests.find(t => !t.lastAttempt) || chapterTests.find(t => !t.lastAttempt) ||
    [...tests].filter(t => !freeLocked(t)).sort((a, b) => a.totalQs - b.totalQs)[0]
  ) : null;

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="section-header mb-4">
        <div>
          <div className="section-title">📝 Mock Tests</div>
          <p style={{ fontSize: 13, color: "var(--text2)", marginTop: 2 }}>
            {fullTests.length} Full · {halfTests.length ? `${halfTests.length} Half · ` : ""}{subjectTests.length} Subject · {dailyTests.length} Daily · {completedFull} full tests completed
          </p>
        </div>
      </div>

      {starter && (
        <div className="card mb-4" style={{ background: "linear-gradient(135deg,var(--blue-mid),var(--purple))", color: "#fff" }}>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>👋 Start here: your first test</div>
          <p style={{ fontSize: 13, opacity: 0.9, marginBottom: 10 }}>
            {starter.title} · {starter.totalQs} questions · {starter.durationMin} min. See where you stand and get your personal study plan.
          </p>
          <button className="btn" style={{ background: "#fff", color: "var(--blue-mid)", fontWeight: 700 }} onClick={() => startTest(starter.id)}>Start my first test →</button>
        </div>
      )}

      {!["6th", "7th", "8th"].includes(user?.profile?.class) && (
        <div className="card mb-4" style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", borderLeft: "4px solid var(--amber)" }}>
          <span style={{ fontSize: 14 }}><strong>🏆 All-India NEET Mock</strong> — free every Sunday, see your All-India rank</span>
          <button className="btn btn-outline btn-sm" onClick={() => navigate("/all-india")}>Open →</button>
        </div>
      )}

      {free && (
        <div className="card mb-4" style={{ borderLeft: "4px solid var(--green)" }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            Free plan: {free.perDay} Daily Practice or Chapter Test a day {free.usedToday >= free.perDay ? "· used today ✅" : "· available now"}
          </div>
          <p style={{ fontSize: 13, color: "var(--text2)", margin: "4px 0 8px" }}>Want every test? Invite 2 friends = 1 month free, or pick a plan.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {!isPortal() && <button className="btn btn-blue btn-sm" onClick={() => navigate("/referral")}>🎁 Invite friends</button>}
            <button className="btn btn-outline btn-sm" onClick={() => navigate("/pricing")}>See plans</button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid4 mb-5">
        <div className="card"><div className="card-title">Total Tests</div><div className="card-value" style={{ color: "var(--blue)" }}>{tests.length}</div><div className="card-sub">{chapterTests.length} chapter tests incl.</div></div>
        <div className="card"><div className="card-title">Full Length</div><div className="card-value" style={{ color: "var(--purple)" }}>{fullTests.length}</div><div className="card-sub">{fullTests[0] ? `${fullTests[0].totalMarks} marks each` : "Full syllabus"}</div></div>
        <div className="card"><div className="card-title">Subject Tests</div><div className="card-value" style={{ color: "var(--green)" }}>{subjectTests.length}</div><div className="card-sub">Bio+Phy+Chem</div></div>
        <div className="card"><div className="card-title">Completed</div><div className="card-value" style={{ color: "var(--amber)" }}>{tests.filter(t => t.lastAttempt?.status === "submitted").length}</div><div className="card-sub">attempts done</div></div>
      </div>

      {/* Filter Tabs */}
      <div className="chip-row mb-3" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {[
          ["all", `All Tests (${tests.length - chapterTests.length})`],
          ...(chapterTests.length ? [["chapter", `Chapter Tests (${chapterTests.length})`]] : []),
          ["full", `Full Length (${fullTests.length})`],
          ...(halfTests.length ? [["half", `Half Length (${halfTests.length})`]] : []),
          ["phy", `Physics (${subjectTests.filter(t => t.subject === "Physics").length})`],
          ["chem", `Chemistry (${subjectTests.filter(t => t.subject === "Chemistry").length})`],
          ["bio", `Biology (${subjectTests.filter(t => t.subject === "Biology").length})`],
          ["daily", `Daily Practice (${dailyTests.length})`],
        ].map(([val, label]) => (
          <span key={val} onClick={() => setFilter(val)} className="chip" style={{ cursor: "pointer", background: filter === val ? "var(--blue-light)" : "var(--gray2)", color: filter === val ? "var(--blue)" : "var(--text2)" }}>{label}</span>
        ))}
      </div>

      {filter === "chapter" && (
        <div className="chip-row mb-3" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {["all", ...["Physics", "Chemistry", "Biology", "Botany", "Zoology"].filter(s => chapterTests.some(t => t.subject === s))].map(sub => (
            <span key={sub} onClick={() => setChSubject(sub)} className="chip" style={{ cursor: "pointer", background: chSubject === sub ? "var(--green-light, #dcfce7)" : "var(--gray2)", color: chSubject === sub ? "var(--green)" : "var(--text2)" }}>
              {sub === "all" ? "All subjects" : sub} ({chapterTests.filter(t => sub === "all" || t.subject === sub).length})
            </span>
          ))}
        </div>
      )}

      <input
        className="form-input mb-5"
        style={{ maxWidth: 320 }}
        placeholder="Search tests by title…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="grid3">
        {visibleTests.map(test => {
          const done = test.lastAttempt?.status === "submitted";
          const inProgress = test.lastAttempt?.status === "in_progress";
          return (
            <div key={test.id} className="card" style={{ position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: typeColor[test.type] || "var(--blue)" }}></div>
              <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
                {typeLabel(test)}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, margin: "4px 0 6px" }}>{test.title}</div>
              <div style={{ fontSize: 12, color: "var(--text2)", display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 10 }}>
                <span>⏱ {test.durationMin}m</span>
                <span>📝 {test.totalQs} Qs</span>
                <span>🎯 {test.totalMarks} marks</span>
              </div>
              {done && (
                <div style={{ marginBottom: 10 }}>
                  <span className="chip chip-green">Done · {test.lastAttempt.score}/{test.totalMarks}</span>
                </div>
              )}
              {done ? (
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => navigate(`/mock/${test.lastAttempt.id}/analysis`)}>Analysis</button>
                  <button className="btn btn-blue btn-sm" style={{ flex: 1 }} onClick={() => startTest(test.id)}>Retake</button>
                </div>
              ) : inProgress ? (
                <button className="btn btn-amber btn-full btn-sm" onClick={() => navigate(`/mock/${test.lastAttempt.id}/start`, { state: { attempt: test.lastAttempt, questions: [], test } })}>
                  ▶ Resume Test
                </button>
              ) : freeLocked(test) ? (
                <button className="btn btn-outline btn-full btn-sm" onClick={() => navigate("/pricing")}>🔒 Unlock with a plan</button>
              ) : (
                <button className="btn btn-blue btn-full btn-sm" onClick={() => startTest(test.id)}>Start Test →</button>
              )}
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="card text-center" style={{ padding: 40 }}>
          <p style={{ color: "var(--text3)" }}>No tests found. Run <code>npm run db:seed</code> to add tests.</p>
        </div>
      )}
      {visible < filtered.length && (
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button className="btn btn-outline" onClick={() => setVisible(v => v + PAGE_SIZE)}>
            Show more ({filtered.length - visible} left)
          </button>
        </div>
      )}
    </div>
  );
}
