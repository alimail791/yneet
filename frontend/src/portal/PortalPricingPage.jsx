import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { brand } from "../utils/brand";
import { hasActivePlan } from "../utils/plan";
import { loadRazorpay } from "./razorpay";
import { LegalLinks } from "../legal/LegalPages";

const fmt = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function PortalPricingPage() {
  const b = brand();
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [months, setMonths] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const active = hasActivePlan(user);
  const plan = b.plans.find((p) => p.months === months) || b.plans[0];

  const pay = async () => {
    setError(null); setBusy(true);
    try {
      if (!(await loadRazorpay())) throw new Error("Could not load the payment page. Check your internet.");
      const { data: o } = await api.post("/portal/checkout", { months });
      const rzp = new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: o.currency, order_id: o.orderId,
        name: o.name, description: `${months} month${months > 1 ? "s" : ""} access`, ...(o.image ? { image: o.image } : {}),
        prefill: o.prefill, theme: { color: b.primaryColor || "#2563eb" },
        handler: async (resp) => {
          try {
            await api.post("/portal/verify", resp);
            await refreshUser();
            navigate("/", { replace: true });
          } catch {
            setError("Payment received but activation is delayed. It will switch on within a few minutes — refresh this page.");
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", () => { setError("Payment failed. Please try again."); setBusy(false); });
      rzp.open();
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Could not start the payment.");
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "24px 16px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: 18, color: "var(--blue)" }}>
          {b.logoUrl && <img src={b.logoUrl} alt="" style={{ height: 32, width: 32, objectFit: "contain", borderRadius: 6 }} />}{b.name}
        </div>
        {active ? <Link to="/" className="btn btn-outline btn-sm">← Back</Link> : <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>}
      </div>

      {active && (
        <div className="card mb-4" style={{ borderLeft: "4px solid var(--green)" }}>
          {user.subscription.plan === "PARTNER_TRIAL"
            ? <><b>Your free trial is active</b> till {new Date(user.subscription.endDate).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}. Pay now and your plan continues straight after it.</>
            : <><b>Your plan is active</b> till {fmt(user.subscription.endDate)}. Renew early — the new months are added after it ends.</>}
        </div>
      )}

      <div className="card" style={{ padding: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>NEET Full Access</h1>
        <p style={{ fontSize: 14, color: "var(--text2)", marginBottom: 16 }}>Full NEET mock tests with rank analysis, chapter tests, PYQs, daily quiz, practice and mistake notebook.</p>
        {b.checkout ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
              {b.plans.map((p) => (
                <button key={p.months} type="button" onClick={() => setMonths(p.months)} className="card"
                  style={{ padding: "10px 4px", textAlign: "center", cursor: "pointer", border: months === p.months ? "2px solid var(--blue-mid)" : "1px solid var(--gray3)", background: months === p.months ? "var(--blue-light)" : "#fff" }}>
                  <div style={{ fontWeight: 800 }}>{p.months} mo</div>
                  <div style={{ fontSize: 13, color: "var(--text2)" }}>₹{p.price.toLocaleString("en-IN")}</div>
                </button>
              ))}
            </div>
            <button className="btn btn-blue btn-full" onClick={pay} disabled={busy}>{busy ? "Opening payment..." : `Pay ₹${plan.price.toLocaleString("en-IN")}`}</button>
            <p style={{ fontSize: 12, color: "var(--text3)", marginTop: 10, textAlign: "center" }}>₹{b.price}/month · each month is 30 days · secure UPI, card and netbanking payment</p>
          </>
        ) : (
          <div style={{ fontSize: 15 }}>
            <p style={{ marginBottom: 12 }}>To activate your plan, please contact {b.name}.</p>
            {b.supportWhatsapp && <a className="btn btn-blue btn-full" href={`https://wa.me/91${b.supportWhatsapp}?text=${encodeURIComponent(`Hi, I want to activate my ${b.name} plan. My mobile: ${user?.phone || ""}`)}`} target="_blank" rel="noreferrer">Message on WhatsApp</a>}
          </div>
        )}
        {error && <p style={{ color: "var(--red)", fontSize: 14, marginTop: 12 }}>{error}</p>}
      </div>
      <p style={{ fontSize: 12, color: "var(--text3)", textAlign: "center", marginTop: 14 }}>By paying you agree to the <Link to="/terms" style={{ color: "var(--text3)", textDecoration: "underline" }}>Terms</Link> and <Link to="/refund-policy" style={{ color: "var(--text3)", textDecoration: "underline" }}>Refund policy</Link>.</p>
      <LegalLinks style={{ marginTop: 8 }} />
    </div>
  );
}
