// YNeet Zoom Map — zoom from a whole subject down to a single fact.
// Level 0 subject (Biology / Chemistry / Physics tabs) → 1 unit → 2 chapter →
// 3 topic (facts + 5-MCQ practice).
// Tiles are sized by NEET weightage and coloured by the student's own accuracy.
// Position lives in the URL (?s=&u=&c=&t=) so the phone's back button zooms out.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../lib/api";
import { ZOOM_BIOLOGY, keyOf } from "../data/zoomBiology";
import { ZOOM_CHEMISTRY } from "../data/zoomChemistry";
import { ZOOM_PHYSICS } from "../data/zoomPhysics";

const SUBJECTS = { Biology: ZOOM_BIOLOGY, Chemistry: ZOOM_CHEMISTRY, Physics: ZOOM_PHYSICS };
// Tile sizes are judged as if every subject were a 90-question paper.
const SCALE = { Biology: 1, Chemistry: 2, Physics: 2 };

const STATUS = {
  strong: { bg: "#d1fae5", border: "#059669", text: "#065f46", label: "Strong (75%+)" },
  ok: { bg: "#fef3c7", border: "#d97706", text: "#92400e", label: "Getting there (50–74%)" },
  weak: { bg: "#fee2e2", border: "#dc2626", text: "#991b1b", label: "Weak (under 50%)" },
  new: { bg: "#fff", border: "#cbd5e1", text: "#334155", label: "Not tried yet" },
};
const statusOf = (n, c, minN = 5) => {
  if (!n || n < minN) return "new";
  const a = (c / n) * 100;
  return a >= 75 ? "strong" : a >= 50 ? "ok" : "weak";
};
const pct = (n, c) => (n ? Math.round((c / n) * 100) : null);

// Bank topics (free text) that belong to one of our curated topics.
const topicMatches = (bankTopic, words) => {
  const k = keyOf(bankTopic);
  return words.some((w) => k.includes(keyOf(w)));
};
function topicStats(chStats, topic) {
  const out = { bank: 0, n: 0, c: 0 };
  if (!chStats) return out;
  for (const [name, s] of Object.entries(chStats.topics || {})) {
    if (!topicMatches(name, topic.match)) continue;
    out.bank += s.bank; out.n += s.n; out.c += s.c;
  }
  return out;
}

export default function ZoomMapPage() {
  const [params, setParams] = useSearchParams();
  const subject = SUBJECTS[params.get("s")] ? params.get("s") : "Biology";
  const data = SUBJECTS[subject];
  const scale = SCALE[subject];
  const [allStats, setAllStats] = useState({});
  const stats = allStats[subject] || null;
  const [anim, setAnim] = useState({ key: 0, origin: "50% 50%", dir: "in" });
  const [query, setQuery] = useState("");
  const loadStats = () => api.get("/zoommap/stats", { params: { subject } })
    .then((r) => setAllStats((a) => ({ ...a, [subject]: r.data.chapters })))
    .catch(() => setAllStats((a) => ({ ...a, [subject]: {} })));
  useEffect(() => { loadStats(); }, [subject]);

  const unit = data.units.find((u) => u.id === params.get("u"));
  const chapter = unit?.chapters.find((c) => keyOf(c.chapter) === params.get("c"));
  const topicIdx = chapter && params.get("t") !== null ? Number(params.get("t")) : NaN;
  const topic = chapter && Number.isInteger(topicIdx) ? chapter.topics[topicIdx] : null;
  const level = topic ? 3 : chapter ? 2 : unit ? 1 : 0;

  // Zoom in from the tapped tile's centre; zoom out (back) by shrinking in.
  const stageRef = useRef(null);
  const prevLevel = useRef(level);
  const lastOrigin = useRef("50% 50%");
  useEffect(() => {
    const dir = level >= prevLevel.current ? "in" : "out";
    prevLevel.current = level;
    setAnim((a) => ({ key: a.key + 1, origin: dir === "in" ? lastOrigin.current : "50% 50%", dir }));
    window.scrollTo({ top: 0 });
  }, [level, subject, params.get("u"), params.get("c"), params.get("t")]);

  const go = (next, e) => {
    if (e?.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      const sr = stageRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
      lastOrigin.current = `${r.left + r.width / 2 - sr.left}px ${r.top + r.height / 2 - sr.top}px`;
    }
    setParams({ s: subject, ...next });
  };

  const chStats = (c) => stats?.[keyOf(c.chapter)];
  const unitTotals = (u) => u.chapters.reduce((a, c) => {
    const s = chStats(c) || {};
    return { q: a.q + (s.expectedQs || 0), n: a.n + (s.attempted || 0), c: a.c + (s.correct || 0) };
  }, { q: 0, n: 0, c: 0 });

  const crumbs = [
    { label: subject, to: {} },
    unit && { label: unit.title, to: { u: unit.id } },
    chapter && { label: chapter.chapter, to: { u: unit.id, c: keyOf(chapter.chapter) } },
    topic && { label: topic.title, to: null },
  ].filter(Boolean);

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "14px 12px 90px" }}>
      <style>{`
        @keyframes zmIn { from { transform: scale(.35); opacity: 0 } to { transform: scale(1); opacity: 1 } }
        @keyframes zmOut { from { transform: scale(1.5); opacity: 0 } to { transform: scale(1); opacity: 1 } }
        .zm-stage { animation: var(--zm-anim) .38s cubic-bezier(.2,.8,.2,1) both; }
        .zm-tile { border: 2px solid; border-radius: 14px; padding: 12px; text-align: left; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; transition: transform .12s; font: inherit; }
        .zm-tile:active { transform: scale(.97); }
        .zm-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; grid-auto-flow: dense; }
        @media (min-width: 640px) { .zm-grid { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); } }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        {level > 0 && (
          <button className="btn btn-outline btn-sm" style={{ whiteSpace: "nowrap", flexShrink: 0 }} onClick={() => go(crumbs[crumbs.length - 2].to)} aria-label="Zoom out">⤺ Zoom out</button>
        )}
        <nav style={{ fontSize: 13, color: "var(--text2)", display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
          {crumbs.map((c, i) => (
            <span key={i}>
              {i > 0 && " › "}
              {c.to && i < crumbs.length - 1
                ? <a href="#" onClick={(e) => { e.preventDefault(); go(c.to); }} style={{ color: "var(--blue-mid)", fontWeight: 600 }}>{c.label}</a>
                : <strong style={{ color: "var(--text)" }}>{c.label}</strong>}
            </span>
          ))}
        </nav>
      </div>

      <div key={anim.key} ref={stageRef} className="zm-stage" style={{ "--zm-anim": anim.dir === "in" ? "zmIn" : "zmOut", transformOrigin: anim.origin }}>
        {level === 0 && <SubjectLevel subject={subject} data={data} scale={scale} stats={stats} unitTotals={unitTotals} go={go} query={query} setQuery={setQuery} />}
        {level === 1 && <UnitLevel unit={unit} scale={scale} chStats={chStats} go={go} />}
        {level === 2 && <ChapterLevel subject={subject} unit={unit} chapter={chapter} s={chStats(chapter)} go={go} />}
        {level === 3 && <TopicLevel subject={subject} unit={unit} chapter={chapter} topic={topic} idx={topicIdx} s={chStats(chapter)} go={go} onPracticed={loadStats} />}
      </div>

      <Legend />
    </div>
  );
}

function Legend() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18, fontSize: 12, color: "var(--text2)" }}>
      {Object.values(STATUS).map((s) => (
        <span key={s.label} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 12, height: 12, borderRadius: 4, background: s.bg, border: `2px solid ${s.border}` }} />{s.label}
        </span>
      ))}
      <span>· Bigger tile = more NEET questions</span>
    </div>
  );
}

function Tile({ status, size = 1, onClick, children }) {
  const s = STATUS[status];
  const rows = size >= 9 ? 3 : size >= 5 ? 2 : 1;
  return (
    <button className="zm-tile" onClick={onClick}
      style={{ background: s.bg, borderColor: s.border, color: s.text, gridRow: `span ${rows}`, minHeight: rows * 92 + (rows - 1) * 10 }}>
      {children}
    </button>
  );
}

const Meta = ({ q, n, c, minN = 5 }) => (
  <span style={{ fontSize: 12, opacity: 0.9 }}>
    {q != null && <>~{q < 10 ? q.toFixed(1) : Math.round(q)} Qs / paper</>}
    {n > 0 && <> · {pct(n, c)}% of {n}</>}
    {n > 0 && n < minN && <> (try more)</>}
  </span>
);

function SubjectLevel({ subject, data, scale, stats, unitTotals, go, query, setQuery }) {
  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 3) return [];
    const out = [];
    for (const u of data.units) for (const c of u.chapters) c.topics.forEach((t, i) => {
      const fact = t.facts.find((f) => f.toLowerCase().includes(q));
      if (t.title.toLowerCase().includes(q) || c.chapter.toLowerCase().includes(q) || fact) out.push({ u, c, t, i, fact });
    });
    return out.slice(0, 12);
  }, [query, data]);

  return (
    <>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {Object.keys(SUBJECTS).map((s) => (
          <button key={s} onClick={() => { setQuery(""); go({ s }); }} className={s === subject ? "btn btn-blue btn-sm" : "btn btn-outline btn-sm"} style={{ flex: 1, justifyContent: "center" }}>{s}</button>
        ))}
      </div>
      <h1 style={{ fontSize: 26, fontWeight: 800, margin: "4px 0" }}>🔍 {subject} Zoom Map</h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 12 }}>{data.idea} Tap any tile to zoom in.</p>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={PLACEHOLDER[subject]}
        style={{ width: "100%", padding: "11px 12px", borderRadius: 10, border: "1.5px solid var(--gray3)", fontSize: 15, marginBottom: 12 }} />
      {hits.length > 0 && (
        <div className="card" style={{ marginBottom: 12, display: "grid", gap: 8 }}>
          {hits.map((h) => (
            <a key={`${h.c.chapter}-${h.i}`} href="#" onClick={(e) => { e.preventDefault(); setQuery(""); go({ u: h.u.id, c: keyOf(h.c.chapter), t: String(h.i) }, e); }} style={{ color: "inherit", textDecoration: "none" }}>
              <strong style={{ color: "var(--blue-mid)" }}>{h.t.title}</strong> <span style={{ fontSize: 12, color: "var(--text2)" }}>· {h.c.chapter}</span>
              {h.fact && <div style={{ fontSize: 13, color: "var(--text2)" }}>{h.fact}</div>}
            </a>
          ))}
        </div>
      )}
      {!stats && <div className="spinner" style={{ margin: "10px auto" }} />}
      <div className="zm-grid">
        {data.units.map((u) => {
          const t = unitTotals(u);
          return (
            <Tile key={u.id} status={statusOf(t.n, t.c, 8)} size={(t.q * scale) / 2.2} onClick={(e) => go({ u: u.id }, e)}>
              <span style={{ fontSize: 26 }}>{u.emoji}</span>
              <strong style={{ fontSize: 15, lineHeight: 1.25 }}>{u.title}</strong>
              <span style={{ fontSize: 12 }}>{u.chapters.length} chapter{u.chapters.length > 1 ? "s" : ""}</span>
              <Meta q={t.q || null} n={t.n} c={t.c} minN={8} />
            </Tile>
          );
        })}
      </div>
    </>
  );
}

const PLACEHOLDER = {
  Biology: "Find a topic or fact (e.g. Okazaki, Kranz, Rh factor)",
  Chemistry: "Find a topic or fact (e.g. Cannizzaro, Ksp, hybridisation)",
  Physics: "Find a topic or formula (e.g. escape speed, Doppler, Zener)",
};

function UnitLevel({ unit, scale, chStats, go }) {
  return (
    <>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>{unit.emoji} {unit.title}</h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 12 }}>{unit.idea}</p>
      <div className="zm-grid">
        {unit.chapters.map((c) => {
          const s = chStats(c) || {};
          return (
            <Tile key={c.chapter} status={statusOf(s.attempted, s.correct)} size={(s.expectedQs || 1) * scale} onClick={(e) => go({ u: unit.id, c: keyOf(c.chapter) }, e)}>
              <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>CLASS {c.classLevel.replace("th", "")}</span>
              <strong style={{ fontSize: 15, lineHeight: 1.25 }}>{c.chapter}</strong>
              <span style={{ fontSize: 12 }}>{c.topics.length} topics</span>
              <Meta q={s.expectedQs} n={s.attempted} c={s.correct} />
            </Tile>
          );
        })}
      </div>
    </>
  );
}

function ChapterLevel({ subject, unit, chapter, s, go }) {
  const practice = `/practice?subject=${subject}&chapter=${encodeURIComponent(chapter.chapter)}`;
  return (
    <>
      <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text2)" }}>CLASS {chapter.classLevel.replace("th", "")} · {unit.title.toUpperCase()}</p>
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>{chapter.chapter}</h1>
      <p style={{ color: "var(--text2)", fontSize: 14 }}>{chapter.idea}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "10px 0 14px", fontSize: 13 }}>
        {s?.expectedQs != null && <span style={pill}>🎯 ~{s.expectedQs} Qs per NEET paper</span>}
        {s?.attempted > 0 && <span style={pill}>✅ {pct(s.attempted, s.correct)}% of {s.attempted} answered</span>}
        {s?.bank > 0 && <span style={pill}>📚 {s.bank} questions to practise</span>}
      </div>
      <div className="zm-grid">
        {chapter.topics.map((t, i) => {
          const ts = topicStats(s, t);
          return (
            <Tile key={t.title} status={statusOf(ts.n, ts.c, 3)} onClick={(e) => go({ u: unit.id, c: keyOf(chapter.chapter), t: String(i) }, e)}>
              <strong style={{ fontSize: 15, lineHeight: 1.25 }}>{t.title}</strong>
              <span style={{ fontSize: 12 }}>{t.facts.length} key facts{ts.bank ? ` · ${ts.bank} Qs` : ""}</span>
              <Meta n={ts.n} c={ts.c} minN={3} />
            </Tile>
          );
        })}
      </div>
      <Link to={practice} className="btn btn-blue" style={{ justifyContent: "center", height: 46, marginTop: 14, width: "100%" }}>Practise the whole chapter</Link>
    </>
  );
}
const pill = { background: "var(--gray2)", borderRadius: 20, padding: "5px 10px", fontWeight: 600 };

function TopicLevel({ subject, unit, chapter, topic, idx, s, go, onPracticed }) {
  const [quiz, setQuiz] = useState(false);
  const ts = topicStats(s, topic);
  const status = statusOf(ts.n, ts.c, 3);
  const next = chapter.topics[idx + 1];
  return (
    <>
      <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text2)" }}>{chapter.chapter.toUpperCase()}</p>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>{topic.title}</h1>
      {ts.n > 0 && (
        <p style={{ fontSize: 13, fontWeight: 700, color: STATUS[status].text, marginBottom: 10 }}>
          Your accuracy here: {pct(ts.n, ts.c)}% of {ts.n}
        </p>
      )}
      <div style={{ display: "grid", gap: 10 }}>
        {topic.facts.map((f, i) => (
          <div key={i} className="card" style={{ display: "flex", gap: 10, padding: 14, animation: `zmIn .35s ${0.06 * i}s both` }}>
            <span style={{ fontWeight: 800, color: "var(--purple)" }}>{i + 1}</span>
            <span style={{ fontSize: 15, lineHeight: 1.55 }}>{f}</span>
          </div>
        ))}
        {topic.hook && (
          <div className="card" style={{ padding: 14, background: "var(--purple-light)", borderColor: "var(--purple)" }}>
            <strong>💡 Remember it: </strong>{topic.hook}
          </div>
        )}
      </div>

      {!quiz && (
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", marginTop: 14 }}>
          <button className="btn btn-blue" style={{ justifyContent: "center", height: 48 }} onClick={() => setQuiz(true)}>Practise 5 MCQs on this</button>
          {next && <button className="btn btn-outline" style={{ justifyContent: "center", height: 48 }} onClick={(e) => go({ u: unit.id, c: keyOf(chapter.chapter), t: String(idx + 1) }, e)}>Next: {next.title} →</button>}
        </div>
      )}
      {quiz && <MiniQuiz subject={subject} chapter={chapter.chapter} match={topic.match} onDone={() => { setQuiz(false); onPracticed(); }} />}
    </>
  );
}

function MiniQuiz({ subject, chapter, match, onDone }) {
  const [state, setState] = useState({ loading: true });
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    api.get("/zoommap/practice", { params: { subject, chapter, match: match.join(","), limit: 5 } })
      .then((r) => setState({ questions: r.data.questions, scope: r.data.scope }))
      .catch((e) => setState({ error: e.response?.status, message: e.response?.data?.message }));
  }, [subject, chapter]);

  if (state.loading) return <div className="card" style={{ marginTop: 14 }}><div className="spinner" style={{ margin: "0 auto" }} /></div>;
  if (state.error === 402) return (
    <div className="card" style={{ marginTop: 14 }}>
      <p style={{ marginBottom: 10 }}>Practice on the Zoom Map needs a YNeet plan. The map itself stays free.</p>
      <Link to="/pricing" className="btn btn-blue">See plans</Link>
    </div>
  );
  if (state.error === 403) return <div className="card" style={{ marginTop: 14 }}><p style={{ marginBottom: 10 }}>{state.message}</p><Link to="/verify" className="btn btn-blue">Confirm now</Link></div>;
  if (state.error || !state.questions?.length) return <div className="card" style={{ marginTop: 14 }}><p>No questions for this one yet. Try practising the whole chapter.</p><button className="btn btn-outline btn-sm" style={{ marginTop: 8 }} onClick={onDone}>Close</button></div>;

  const qs = state.questions;
  if (i >= qs.length) return (
    <div className="card" style={{ marginTop: 14, textAlign: "center" }}>
      <p style={{ fontSize: 30, fontWeight: 800 }}>{score} / {qs.length}</p>
      <p style={{ color: "var(--text2)", marginBottom: 12 }}>{score === qs.length ? "Perfect! This topic is turning green." : score >= qs.length / 2 ? "Good — read the facts once more and try again." : "Re-read the facts above, then try another set."}</p>
      <button className="btn btn-blue" onClick={onDone}>Back to the map</button>
    </div>
  );

  const q = qs[i];
  const opts = [q.optionA, q.optionB, q.optionC, q.optionD];
  const answer = (k) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.correctOpt) setScore((s) => s + 1);
    api.post("/practice/solve", { questionId: q.id, selected: k }).catch(() => {});
  };
  return (
    <div className="card" style={{ marginTop: 14 }}>
      <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text2)", marginBottom: 6 }}>
        QUESTION {i + 1} OF {qs.length}{state.scope === "chapter" ? " · from the whole chapter" : ""}{q.isPYQ && q.pyqYear ? ` · NEET ${q.pyqYear}` : ""}
      </p>
      <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6, marginBottom: 12, whiteSpace: "pre-wrap" }}>{q.questionText}</p>
      <div style={{ display: "grid", gap: 8 }}>
        {opts.map((o, k) => {
          const done = picked !== null;
          const right = done && k === q.correctOpt;
          const wrong = done && k === picked && k !== q.correctOpt;
          return (
            <button key={k} onClick={() => answer(k)} className="btn btn-outline"
              style={{ justifyContent: "flex-start", textAlign: "left", height: "auto", padding: "10px 12px", whiteSpace: "normal",
                background: right ? "var(--green-light)" : wrong ? "var(--red-light)" : undefined,
                borderColor: right ? "var(--green)" : wrong ? "var(--red)" : undefined }}>
              <strong style={{ marginRight: 8 }}>{"ABCD"[k]}</strong>{o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <>
          {q.explanation && <p style={{ marginTop: 12, fontSize: 14, lineHeight: 1.55, color: "var(--text2)" }}>{q.explanation}</p>}
          <button className="btn btn-blue" style={{ marginTop: 12, width: "100%", justifyContent: "center" }} onClick={() => { setPicked(null); setI(i + 1); }}>
            {i + 1 < qs.length ? "Next question" : "See score"}
          </button>
        </>
      )}
    </div>
  );
}
