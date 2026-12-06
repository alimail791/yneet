import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { apiBase, portalHeaders, platformName } from "../utils/brand";
import AdminPartnersPage from "../pages/admin/AdminPartnersPage";

// Owner admin for the white-label platform (partners.<domain>/admin):
// own username + password, change password, forgot password.
const TOKEN = "portal_admin_token";
const client = axios.create();
client.interceptors.request.use((c) => {
  c.baseURL = apiBase();
  Object.assign(c.headers, portalHeaders());
  try { const t = localStorage.getItem(TOKEN); if (t) c.headers.Authorization = `Bearer ${t}`; } catch { /* ignore */ }
  return c;
});
client.interceptors.response.use((r) => r, (e) => {
  if (e.response?.status === 401 && !/\/portal-admin\/(login|forgot-password|reset-password)/.test(e.config?.url || "")) {
    try { localStorage.removeItem(TOKEN); } catch { /* ignore */ }
    window.location.href = "/admin/login";
  }
  return Promise.reject(e);
});
const msg = (e, f = "Something went wrong") => e?.response?.data?.message || f;
const hasToken = () => { try { return !!localStorage.getItem(TOKEN); } catch { return false; } };

export function OwnerLogin({ mode }) {
  const navigate = useNavigate();
  const [f, setF] = useState({ username: "", password: "", code: "" });
  const [step, setStep] = useState("ask");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const forgot = mode === "forgot";
  const submit = async (e) => {
    e.preventDefault(); setError(null); setBusy(true);
    try {
      let d;
      if (!forgot) d = (await client.post("/portal-admin/login", f)).data;
      else if (step === "ask") { const r = await client.post("/portal-admin/forgot-password", { username: f.username }); setInfo(r.data.message); setStep("code"); setBusy(false); return; }
      else d = (await client.post("/portal-admin/reset-password", { username: f.username, code: f.code, password: f.password })).data;
      localStorage.setItem(TOKEN, d.token);
      navigate("/admin", { replace: true });
    } catch (err) { setError(msg(err)); }
    setBusy(false);
  };
  const field = (label, k, props = {}) => <div className="form-group"><label className="form-label">{label}</label><input className="form-input" value={f[k]} onChange={set(k)} {...props} /></div>;
  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--gray)" }}>
      <form onSubmit={submit} className="card" style={{ width: "100%", maxWidth: 380, padding: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--blue)", textAlign: "center" }}>{platformName()} Admin</h1>
        <p style={{ textAlign: "center", fontSize: 14, color: "var(--text2)", marginBottom: 18 }}>{forgot ? "Reset your admin password" : "Owner login"}</p>
        {field("Username", "username", { required: true, autoComplete: "username", disabled: forgot && step === "code" })}
        {!forgot && field("Password", "password", { type: "password", required: true, autoComplete: "current-password" })}
        {forgot && step === "code" && <>{field("6-digit code", "code", { inputMode: "numeric", required: true })}{field("New password (8+ characters)", "password", { type: "password", minLength: 8, required: true, autoComplete: "new-password" })}</>}
        {info && <p style={{ color: "var(--green)", fontSize: 14, marginBottom: 10 }}>{info}</p>}
        {error && <p style={{ color: "var(--red)", fontSize: 14, marginBottom: 10 }}>{error}</p>}
        <button className="btn btn-blue btn-full" disabled={busy}>{busy ? "Please wait..." : !forgot ? "Log in" : step === "ask" ? "Send code" : "Set new password"}</button>
        <p style={{ textAlign: "center", fontSize: 13, marginTop: 14 }}>
          {forgot ? <Link to="/admin/login" style={{ color: "var(--blue-mid)" }}>Back to login</Link> : <Link to="/admin/forgot" style={{ color: "var(--text2)" }}>Forgot password?</Link>}
        </p>
      </form>
    </div>
  );
}

function Account({ admin, onClose, onSaved }) {
  const [f, setF] = useState({ username: admin.username, email: admin.email || "", current: "", password: "", confirm: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const saveProfile = async () => {
    try { const { data } = await client.put("/portal-admin/me", { username: f.username, email: f.email }); onSaved(data.admin); alert("Saved."); } catch (e) { alert(msg(e)); }
  };
  const changePw = async () => {
    if (f.password !== f.confirm) return alert("New passwords don't match.");
    try { const { data } = await client.post("/portal-admin/change-password", { current: f.current, password: f.password }); localStorage.setItem(TOKEN, data.token); setF({ ...f, current: "", password: "", confirm: "" }); alert("Password changed. Other devices are logged out."); } catch (e) { alert(msg(e)); }
  };
  const field = (label, k, props = {}) => <div className="form-group"><label className="form-label">{label}</label><input className="form-input" value={f[k]} onChange={set(k)} {...props} /></div>;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.4)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} className="card" style={{ width: "100%", maxWidth: 420, maxHeight: "90vh", overflowY: "auto" }}>
        <h3 style={{ fontWeight: 800, marginBottom: 10 }}>My account</h3>
        {field("Username", "username")}
        {field("Email for password reset codes", "email", { type: "email" })}
        <button className="btn btn-outline btn-sm" onClick={saveProfile}>Save</button>
        <hr style={{ margin: "16px 0", border: "none", borderTop: "1px solid var(--gray3)" }} />
        <h3 style={{ fontWeight: 800, marginBottom: 10 }}>Change password</h3>
        {field("Current password", "current", { type: "password", autoComplete: "current-password" })}
        {field("New password (8+ characters)", "password", { type: "password", autoComplete: "new-password" })}
        {field("Confirm new password", "confirm", { type: "password", autoComplete: "new-password" })}
        <div style={{ display: "flex", gap: 8 }}><button className="btn btn-blue btn-sm" onClick={changePw}>Change password</button><button className="btn btn-outline btn-sm" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}

export default function OwnerAdmin() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [account, setAccount] = useState(false);
  useEffect(() => {
    if (!hasToken()) { navigate("/admin/login", { replace: true }); return; }
    client.get("/portal-admin/me").then((r) => setAdmin(r.data.admin)).catch(() => {});
  }, []);
  if (!admin) return <div className="loading-screen"><div className="spinner" /></div>;
  const logout = () => { localStorage.removeItem(TOKEN); navigate("/admin/login", { replace: true }); };
  return (
    <div>
      <nav className="app-nav">
        <div className="nav-logo">{platformName()} Admin</div>
        <div className="nav-right">
          <button className="btn btn-outline btn-sm" onClick={() => setAccount(true)}>👤 {admin.username}</button>
          <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
        </div>
      </nav>
      {account && <Account admin={admin} onClose={() => setAccount(false)} onSaved={setAdmin} />}
      <div className="page-content">
        <AdminPartnersPage client={client} base="/portal-admin/partners" consoleOrigin={window.location.origin} />
      </div>
    </div>
  );
}
