import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { brand, deviceId } from "../utils/brand";
import { LegalLinks } from "../legal/LegalPages";

const CLASSES = [["11th", "Class 11"], ["12th", "Class 12"], ["Dropper", "Dropper / Repeater"], ["10th", "Class 10"], ["9th", "Class 9"]];

// Phone + password sign-up / login on a partner's portal.
export default function PortalAuthPage({ mode }) {
  const b = brand();
  const { user, portalLogin } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", phone: "", password: "", classLevel: "12th", examYear: new Date().getFullYear() + 1 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(() => { try { const r = sessionStorage.getItem("portal_logout_reason"); sessionStorage.removeItem("portal_logout_reason"); return r || null; } catch { return null; } });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const register = mode === "register";
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError(null); setBusy(true);
    try {
      const { data } = await api.post(register ? "/portal/register" : "/portal/login", { ...f, deviceId: deviceId() });
      const u = await portalLogin(data.token);
      const active = u?.subscription?.status === "active" && new Date(u.subscription.endDate) > new Date();
      navigate(active ? "/" : "/pricing", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--gray)" }}>
      <form onSubmit={submit} className="card" style={{ width: "100%", maxWidth: 400, padding: 28 }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          {b.logoUrl && <img src={b.logoUrl} alt="" style={{ height: 64, width: 64, objectFit: "contain", borderRadius: 12, marginBottom: 8 }} />}
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--blue)" }}>{b.name}</h1>
          <p style={{ fontSize: 14, color: "var(--text2)" }}>{register ? (b.trialDays > 0 ? `Create your account — ${b.trialDays}-day free trial, no payment needed` : "Create your account to start NEET mock tests") : "Log in to your NEET test series"}</p>
        </div>
        {register && (
          <div className="form-group"><label className="form-label">Full name</label>
            <input className="form-input" value={f.name} onChange={set("name")} autoComplete="name" required /></div>
        )}
        <div className="form-group"><label className="form-label">Mobile number</label>
          <input className="form-input" value={f.phone} onChange={set("phone")} inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile" required /></div>
        <div className="form-group"><label className="form-label">Password</label>
          <input className="form-input" type="password" value={f.password} onChange={set("password")} autoComplete={register ? "new-password" : "current-password"} minLength={6} required /></div>
        {register && (
          <div style={{ display: "flex", gap: 10 }}>
            <div className="form-group" style={{ flex: 1 }}><label className="form-label">Class</label>
              <select className="form-input" value={f.classLevel} onChange={set("classLevel")}>{CLASSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div className="form-group" style={{ width: 120 }}><label className="form-label">NEET year</label>
              <select className="form-input" value={f.examYear} onChange={set("examYear")}>{[0, 1, 2, 3].map((i) => { const y = new Date().getFullYear() + i; return <option key={y} value={y}>{y}</option>; })}</select></div>
          </div>
        )}
        {error && <p style={{ color: "var(--red)", fontSize: 14, marginBottom: 10 }}>{error}</p>}
        <button className="btn btn-blue btn-full" disabled={busy}>{busy ? "Please wait..." : register ? (b.trialDays > 0 ? "Start free trial" : "Create account") : "Log in"}</button>
        <p style={{ textAlign: "center", fontSize: 14, marginTop: 16, color: "var(--text2)" }}>
          {register ? <>Already have an account? <Link to="/login" style={{ color: "var(--blue-mid)", fontWeight: 700 }}>Log in</Link></>
            : <>New here? <Link to="/register" style={{ color: "var(--blue-mid)", fontWeight: 700 }}>Create an account</Link></>}
        </p>
        {!register && (
          <p style={{ textAlign: "center", fontSize: 13, marginTop: 8, color: "var(--text3)" }}>
            Forgot password? {b.supportWhatsapp ? <a href={`https://wa.me/91${b.supportWhatsapp}?text=${encodeURIComponent(`Hi, please reset my ${b.name} password. My mobile: `)}`} target="_blank" rel="noreferrer" style={{ color: "var(--blue-mid)" }}>Message us on WhatsApp</a> : "Contact support."}
          </p>
        )}
        <p style={{ textAlign: "center", fontSize: 12, marginTop: 12 }}><Link to="/support" style={{ color: "var(--text3)" }}>About {b.name}</Link></p>
        <LegalLinks style={{ marginTop: 6 }} />
      </form>
    </div>
  );
}
