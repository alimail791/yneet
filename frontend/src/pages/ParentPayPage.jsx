import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../lib/api";

// app.yneet.in/pay/<token> — a parent pays for their child's YNeet plan without
// logging in. The link comes from the student ("Ask parent to pay") or from
// YNeet's WhatsApp reminder to the parent. See backend routes/parentPay.js.
const loadRazorpay = () => new Promise((resolve) => {
  if (window.Razorpay) return resolve(true);
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve(true);
  s.onerror = () => resolve(false);
  document.body.appendChild(s);
});
const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const TITLES = { 12: "Full year", 6: "6 months", 1: "1 month" };

export default function ParentPayPage() {
  const { token } = useParams();
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");
  const [months, setMonths] = useState(12);
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    api.get(`/parent-pay/${encodeURIComponent(token)}`).then((r) => setD(r.data)).catch((e) => setErr(e?.response?.data?.message || "This link could not be opened."));
  }, [token]);

  const pay = async () => {
    setErr(""); setPaying(true);
    try {
      if (!(await loadRazorpay())) throw new Error("Could not load the payment window. Check your internet and try again.");
      const { data: o } = await api.post(`/parent-pay/${encodeURIComponent(token)}/checkout`, { months });
      const rzp = new window.Razorpay({
        key: o.keyId, amount: o.amount, currency: o.currency, order_id: o.orderId,
        name: "YNeet", description: `${d.student.firstName} · ${TITLES[months] || `${months} months`}`,
        theme: { color: "#1e3a8a" },
        handler: async (resp) => {
          try {
            const { data: v } = await api.post(`/parent-pay/${encodeURIComponent(token)}/verify`, resp);
            try { window.gtag?.("event", "purchase", { transaction_id: resp.razorpay_payment_id, value: o.amount / 100, currency: "INR", items: [{ item_id: `PARENT_${months}M`, item_name: "Parent payment", quantity: months }] }); } catch { /* ignore */ }
            setDone({ endDate: v.endDate, paymentId: resp.razorpay_payment_id });
          } catch (e) { setErr(e?.response?.data?.message || `Payment received but activation failed. Send payment ID ${resp.razorpay_payment_id} to YNeet on WhatsApp.`); }
          setPaying(false);
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      rzp.on("payment.failed", () => { setErr("Payment failed. Please try again."); setPaying(false); });
      rzp.open();
    } catch (e) { setErr(e?.response?.data?.message || e.message || "Something went wrong."); setPaying(false); }
  };

  const wrap = { minHeight: "100vh", background: "var(--gray)", padding: "32px 16px" };
  const card = { maxWidth: 460, margin: "0 auto", padding: 24 };
  const btn = { width: "100%", padding: "13px 0", borderRadius: "var(--r)", border: "none", background: "var(--blue-mid)", color: "#fff", fontWeight: 800, fontSize: 16, cursor: "pointer" };

  if (err && !d) return <div style={wrap}><div className="card" style={{ ...card, textAlign: "center" }}><h1 style={{ fontSize: 20, fontWeight: 800 }}>Link not valid</h1><p style={{ color: "var(--text2)", marginTop: 8 }}>{err}</p></div></div>;
  if (!d) return <div style={wrap}><div className="card" style={{ ...card, textAlign: "center", color: "var(--text3)" }}>Loading…</div></div>;

  const { student, plan, week, tier, prices } = d;
  if (done) return (
    <div style={wrap}><div className="card" style={{ ...card, textAlign: "center" }}>
      <div style={{ fontSize: 44 }}>✅</div>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "6px 0" }}>Thank you!</h1>
      <p style={{ color: "var(--text2)" }}>{student.firstName}'s YNeet plan is active till <strong>{fmtDate(done.endDate)}</strong>. Everything unlocks on their next visit.</p>
      <p style={{ fontSize: 12, color: "var(--text3)", marginTop: 12 }}>Payment ID: {done.paymentId}</p>
    </div></div>
  );

  const sel = prices.find((p) => p.months === months) || prices[0];
  return (
    <div style={wrap}>
      <div className="card" style={card}>
        <div style={{ fontWeight: 800, fontSize: 22, color: "var(--blue)" }}>Y<span style={{ color: "#F2A93B" }}>Neet</span></div>
        <h1 style={{ fontSize: 21, fontWeight: 800, margin: "14px 0 4px" }}>{student.firstName}'s NEET preparation</h1>
        <p style={{ fontSize: 13.5, color: "var(--text2)" }}>{[student.classLabel, tier.label].filter(Boolean).join(" · ")}</p>

        {week && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, margin: "16px 0" }}>
            {[["Study days", `${week.activeDays}/7`], ["Tests", week.tests], ["Average", week.avgPct != null ? `${week.avgPct}%` : "—"]].map(([l, v]) => (
              <div key={l} style={{ background: "var(--blue-light)", borderRadius: 12, padding: "10px 6px", textAlign: "center" }}>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{v}</div><div style={{ fontSize: 11.5, color: "var(--text3)" }}>{l} · last 7 days</div>
              </div>
            ))}
          </div>
        )}
        {week?.weakChapters?.length > 0 && <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 12 }}>Chapters to work on: {week.weakChapters.join(", ")}</p>}

        <p style={{ fontSize: 14, margin: "6px 0 14px", padding: "10px 12px", borderRadius: 10, background: plan.active ? "var(--amber-light)" : "var(--red-light)", color: plan.active ? "var(--amber)" : "var(--red)" }}>
          {tier.free ? "YNeet is free for this class — nothing to pay." : plan.active ? `Current ${plan.trial ? "free trial" : "plan"} ends on ${fmtDate(plan.endDate)}. New months are added after it.` : "The plan has ended. Pay below to continue without losing progress."}
        </p>

        {!tier.free && (
          <>
            {prices.slice().reverse().map((p) => (
              <button key={p.months} type="button" onClick={() => setMonths(p.months)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", marginBottom: 8, borderRadius: 12, cursor: "pointer", textAlign: "left", background: months === p.months ? "var(--blue-light)" : "#fff", border: months === p.months ? "2px solid var(--blue-mid)" : "1.5px solid var(--gray3)" }}>
                <span><strong>{TITLES[p.months]}</strong>{p.months === 12 && <span className="chip chip-green" style={{ marginLeft: 6, fontSize: 11 }}>Best value</span>}
                  <span style={{ display: "block", fontSize: 12.5, color: "var(--text3)" }}>{p.months > 1 ? `${inr(Math.round(p.price / p.months))}/month` : "Pay as you go"}{p.saving > 0 && <span style={{ color: "var(--green)", fontWeight: 700 }}> · save {inr(p.saving)}</span>}</span>
                </span>
                <strong style={{ fontSize: 18 }}>{inr(p.price)}</strong>
              </button>
            ))}
            <button style={{ ...btn, marginTop: 6 }} disabled={paying || !sel} onClick={pay}>{paying ? "Opening payment…" : `Pay ${inr(sel?.price || 0)} securely`}</button>
            <p style={{ fontSize: 12, color: "var(--text3)", marginTop: 10, textAlign: "center" }}>One-time payment via Razorpay (UPI, cards, net banking). No auto-charge.</p>
          </>
        )}
        {err && <p style={{ color: "var(--red)", fontSize: 13, marginTop: 10 }}>{err}</p>}
        <p style={{ fontSize: 12.5, color: "var(--text3)", marginTop: 16, textAlign: "center" }}>
          Questions? <a href="https://wa.me/919443424064?text=Hi%2C%20I%20have%20a%20question%20about%20my%20child%27s%20YNeet%20plan" target="_blank" rel="noreferrer">WhatsApp YNeet</a>
        </p>
      </div>
    </div>
  );
}
