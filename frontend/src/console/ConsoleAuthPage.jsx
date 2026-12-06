import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import consoleApi, { PARTNER_TOKEN, errMsg } from "./consoleApi";
import { platformName } from "../utils/brand";

const PLATFORMS = [["youtube", "YouTube channel"], ["instagram", "Instagram page"], ["telegram", "Telegram channel"], ["coaching", "Coaching centre / tutor"], ["other", "Other"]];

export default function ConsoleAuthPage({ mode }) {
  const navigate = useNavigate();
  const [f, setF] = useState({ name: "", brandName: "", email: "", phone: "", password: "", platform: "youtube", channelUrl: "", followers: "", city: "", code: "", acceptTerms: false });
  const [step, setStep] = useState("email"); // forgot: email → code
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const done = (data) => { localStorage.setItem(PARTNER_TOKEN, data.token); navigate("/dashboard", { replace: true }); };

  const submit = async (e) => {
    e.preventDefault(); setError(null); setBusy(true);
    try {
      if (mode === "apply") done((await consoleApi.post("/partner/apply", f)).data);
      else if (mode === "login") done((await consoleApi.post("/partner/login", f)).data);
      else if (step === "email") { const { data } = await consoleApi.post("/partner/forgot-password", { email: f.email }); setMsg(data.message); setStep("code"); }
      else done((await consoleApi.post("/partner/reset-password", { email: f.email, code: f.code, password: f.password })).data);
    } catch (err) { setError(errMsg(err)); }
    setBusy(false);
  };

  const field = (label, k, props = {}) => (
    <div className="form-group"><label className="form-label">{label}</label><input className="form-input" value={f[k]} onChange={set(k)} {...props} /></div>
  );
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--gray)" }}>
      <form onSubmit={submit} className="card" style={{ width: "100%", maxWidth: mode === "apply" ? 520 : 400, padding: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--blue)", textAlign: "center" }}><Link to="/" style={{ color: "inherit", textDecoration: "none" }}>{platformName()}</Link></h1>
        <p style={{ textAlign: "center", fontSize: 14, color: "var(--text2)", marginBottom: 18 }}>
          {mode === "apply" ? "Launch your own NEET test series under your brand — your logo, your price, zero tech work." : mode === "login" ? "Partner login" : "Reset your password"}
        </p>
        {mode === "apply" && <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {field("Your name", "name", { required: true })}
            {field("Brand / channel name", "brandName", { required: true, placeholder: "e.g. Dr Raj NEET" })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {field("Email", "email", { type: "email", required: true })}
            {field("WhatsApp number", "phone", { inputMode: "numeric", required: true })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="form-group"><label className="form-label">Where is your audience?</label>
              <select className="form-input" value={f.platform} onChange={set("platform")}>{PLATFORMS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            {field("Followers / students", "followers", { inputMode: "numeric", placeholder: "e.g. 50000" })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}>
            {field("Channel / page link", "channelUrl", { placeholder: "https://youtube.com/@..." })}
            {field("City", "city")}
          </div>
          {field("Password (8+ characters)", "password", { type: "password", minLength: 8, required: true, autoComplete: "new-password" })}
          <label style={{ display: "flex", gap: 8, fontSize: 14, marginBottom: 14, alignItems: "flex-start" }}>
            <input type="checkbox" checked={f.acceptTerms} onChange={set("acceptTerms")} style={{ marginTop: 4 }} />
            <span>I accept the <Link to="/agreement" target="_blank" style={{ color: "var(--blue-mid)" }}>partner agreement</Link>.</span>
          </label>
        </>}
        {mode === "login" && <>{field("Email or WhatsApp number", "email", { required: true, autoComplete: "username" })}{field("Password", "password", { type: "password", required: true, autoComplete: "current-password" })}</>}
        {mode === "forgot" && <>
          {field("Email", "email", { type: "email", required: true, disabled: step === "code" })}
          {step === "code" && <>{field("6-digit code from the email", "code", { inputMode: "numeric", required: true })}{field("New password (8+ characters)", "password", { type: "password", minLength: 8, required: true })}</>}
        </>}
        {msg && <p style={{ color: "var(--green)", fontSize: 14, marginBottom: 10 }}>{msg}</p>}
        {error && <p style={{ color: "var(--red)", fontSize: 14, marginBottom: 10 }}>{error}</p>}
        <button className="btn btn-blue btn-full" disabled={busy}>{busy ? "Please wait..." : mode === "apply" ? "Create my portal" : mode === "login" ? "Log in" : step === "email" ? "Send code" : "Set new password"}</button>
        <p style={{ textAlign: "center", fontSize: 14, marginTop: 14, color: "var(--text2)" }}>
          {mode === "apply" ? <>Already a partner? <Link to="/login" style={{ color: "var(--blue-mid)", fontWeight: 700 }}>Log in</Link></>
            : <><Link to="/apply" style={{ color: "var(--blue-mid)", fontWeight: 700 }}>Become a partner</Link>{mode === "login" && <> · <Link to="/forgot" style={{ color: "var(--text2)" }}>Forgot password?</Link></>}</>}
        </p>
      </form>
    </div>
  );
}
