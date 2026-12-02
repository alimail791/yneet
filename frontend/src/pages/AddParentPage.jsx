import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";

// app.yneet.in/add-parent/<token> — a student adds a parent's WhatsApp number in one
// tap, without logging in. The link comes from YNeet's email/WhatsApp to existing
// students (Raise Academy utils/parentAsk.js). Backend: routes/addParent.js.
export default function AddParentPage() {
  const { token } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [num, setNum] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    api.get(`/add-parent/${encodeURIComponent(token)}`).then((r) => setD(r.data)).catch((e) => setErr(e?.response?.data?.message || "This link could not be opened."));
  }, [token]);

  const save = async () => {
    const n = num.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(n)) { setErr("Enter your parent's 10-digit WhatsApp number."); return; }
    setBusy(true); setErr("");
    try { const { data } = await api.post(`/add-parent/${encodeURIComponent(token)}`, { parentPhone: n }); setDone(data.saved || "saved"); }
    catch (e) { setErr(e?.response?.data?.message || "Could not save. Please try again."); }
    setBusy(false);
  };

  const wrap = { minHeight: "100vh", background: "var(--gray)", padding: "32px 16px" };
  const card = { maxWidth: 440, margin: "0 auto", padding: 24 };
  if (err && !d) return <div style={wrap}><div className="card" style={{ ...card, textAlign: "center" }}><h1 style={{ fontSize: 20, fontWeight: 800 }}>Link not valid</h1><p style={{ color: "var(--text2)", marginTop: 8 }}>{err}</p></div></div>;
  if (!d) return <div style={wrap}><div className="card" style={{ ...card, textAlign: "center", color: "var(--text3)" }}>Loading…</div></div>;

  return (
    <div style={wrap}>
      <div className="card" style={card}>
        <div style={{ fontWeight: 800, fontSize: 22, color: "var(--blue)" }}>Y<span style={{ color: "#F2A93B" }}>Neet</span></div>
        {done ? (
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <div style={{ fontSize: 44 }}>✅</div>
            <h1 style={{ fontSize: 21, fontWeight: 800, margin: "6px 0" }}>Saved!</h1>
            <p style={{ color: "var(--text2)" }}>Your parent ({done}) will get your weekly progress report on WhatsApp, and a reminder if you miss a few days.</p>
            <a href="/" className="btn btn-blue" style={{ marginTop: 16, display: "inline-block", textDecoration: "none" }}>Open YNeet</a>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize: 21, fontWeight: 800, margin: "14px 0 6px" }}>Hi {d.firstName}, add your parent's WhatsApp</h1>
            <p style={{ fontSize: 14, color: "var(--text2)", marginBottom: 14 }}>
              Every week they get a short report: your study days, test scores and the chapters to work on. Free, and it takes 10 seconds.
            </p>
            {d.saved && <p style={{ fontSize: 13, color: "var(--green)", marginBottom: 10 }}>Already saved: {d.saved}. Enter a new number to change it.</p>}
            <input className="form-input" type="tel" inputMode="numeric" autoFocus placeholder="Parent's WhatsApp number" value={num} onChange={(e) => setNum(e.target.value)} style={{ width: "100%", marginBottom: 10 }} />
            <button className="btn btn-blue" style={{ width: "100%", padding: "12px 0", fontWeight: 800 }} disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</button>
            {err && <p style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{err}</p>}
            <p style={{ fontSize: 12, color: "var(--text3)", marginTop: 12 }}>Only used for your progress reports. Your parent can reply STOP anytime.</p>
          </>
        )}
      </div>
    </div>
  );
}
