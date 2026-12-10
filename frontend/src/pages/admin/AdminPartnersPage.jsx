import { useEffect, useState } from "react";
import api from "../../lib/api";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" }) : "—");
const CHIP = { pending: "chip-amber", approved: "chip-green", suspended: "chip-red", paid: "chip-green", refunded: "chip-red" };
const wa = (phone, text) => `https://wa.me/91${String(phone || "").replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(text)}`;
const Tile = ({ label, value, sub }) => (
  <div className="card" style={{ padding: 14 }}><div style={{ fontSize: 12, color: "var(--text2)" }}>{label}</div><div style={{ fontSize: 20, fontWeight: 800 }}>{value}</div>{sub && <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 2 }}>{sub}</div>}</div>
);
const Stat = ({ label, children }) => <div><div style={{ fontSize: 11, color: "var(--text3)" }}>{label}</div><div style={{ fontWeight: 700 }}>{children}</div></div>;

// White-label partners: approve, set fee / payout mode / Route account, weekly payouts, refunds, sharing flags.
// Used on YNeet's admin (default client) and on the white-label owner admin
// (its own client and base path, see console/OwnerAdmin.jsx).
export default function AdminPartnersPage({ client = api, base = "/admin/partners", consoleOrigin }) {
  const [data, setData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [payoutStatus, setPayoutStatus] = useState("pending");
  const [flags, setFlags] = useState([]);
  const [dups, setDups] = useState([]);
  const [open, setOpen] = useState(null); // partner id with payments shown
  const [payments, setPayments] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = () => Promise.all([
    client.get(`${base}`).then((r) => setData(r.data)),
    client.get(`${base}/summary`).then((r) => setSummary(r.data.summary)),
    client.get(`${base}/flags`).then((r) => { setFlags(r.data.flags); setDups(r.data.duplicates || []); }),
  ]).catch(() => {});
  const loadPayouts = () => client.get(`${base}/payouts`, { params: { status: payoutStatus } }).then((r) => setPayouts(r.data.payouts)).catch(() => {});
  useEffect(() => { load(); }, []);
  useEffect(() => { loadPayouts(); }, [payoutStatus]);

  const update = async (p, body) => {
    try { await client.put(`${base}/${p.id}`, body); await load(); return true; }
    catch (e) { alert(e?.response?.data?.message || "Update failed"); return false; }
  };
  const approve = async (p) => {
    if (!(await update(p, { status: "approved" }))) return;
    window.open(wa(p.phone, `Hi ${p.name.split(" ")[0]}, your ${p.brandName} NEET test portal is live! 🎉\n\nStudent link: ${p.portalUrl}\nYour dashboard: ${consoleUrl()}/login\n\nSet your logo, colours and price in the dashboard, then share the link with your students.`), "_blank", "noopener");
  };
  const ask = (p, label, key, current) => {
    const v = window.prompt(`${label} for ${p.brandName}:`, current ?? "");
    if (v !== null) update(p, { [key]: v });
  };
  const consoleUrl = () => consoleOrigin || (data?.defaults?.consoleHost ? `https://${data.defaults.consoleHost}` : `${window.location.origin}/?partner=partners`);
  const dashboardUrl = (token) => consoleOrigin || data?.defaults?.consoleHost
    ? `${consoleUrl()}/dashboard#imp=${encodeURIComponent(token)}`
    : `${window.location.origin}/dashboard?partner=partners#imp=${encodeURIComponent(token)}`;
  const impersonate = async (p) => {
    const { data: d } = await client.post(`${base}/${p.id}/impersonate`);
    window.open(dashboardUrl(d.token), "_blank", "noopener");
  };
  const showPayments = async (p) => {
    if (open === p.id) { setOpen(null); return; }
    const { data: d } = await client.get(`${base}/${p.id}/payments`);
    setPayments(d.payments); setOpen(p.id);
  };
  const refund = async (pay) => {
    if (!window.confirm(`Refund ${inr(pay.amount)} in full? This also reverses the partner's share.`)) return;
    try { await client.post(`${base}/payments/${pay.id}/refund`, { reason: "admin refund" }); const { data: d } = await client.get(`${base}/${open}/payments`); setPayments(d.payments); load(); }
    catch (e) { alert(e?.response?.data?.message || "Refund failed"); }
  };
  const runPayouts = async () => {
    setBusy(true);
    try { const { data: d } = await client.post(`${base}/payouts/run`); alert(d.created ? `${d.created} payout(s) created.` : "Nothing owed up to last Sunday."); loadPayouts(); load(); }
    catch (e) { alert(e?.response?.data?.message || "Failed"); }
    setBusy(false);
  };
  const markPaid = async (p) => {
    const ref = window.prompt(`Mark ${inr(p.amount)} to ${p.partner.brandName} as paid.\nUPI / bank reference (UTR):`, "");
    if (!ref) return;
    try { await client.post(`${base}/payouts/${p.id}/paid`, { reference: ref }); loadPayouts(); load(); }
    catch (e) { alert(e?.response?.data?.message || "Failed"); }
  };

  if (!data) return <div className="spinner" />;
  const d = data.defaults;
  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Partners</h1>
      <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 16 }}>
        Default fee ₹{d.platformFee}/login/month · minimum student price ₹{d.minPrice} · split payments held {d.holdDays} days · gateway charge {d.gatewayPct}% taken from the partner share
        {d.baseDomain ? <> · portals on <b>*.{d.baseDomain}</b> · console <b>{d.consoleHost}</b></> : <> · <b style={{ color: "var(--red)" }}>PORTAL_BASE_DOMAIN not set</b></>}
      </p>

      {summary && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 20 }}>
          <Tile label="Your fees today" value={inr(summary.feesToday)} />
          <Tile label="Your fees this week" value={inr(summary.feesThisWeek)} />
          <Tile label="Your fees this month" value={inr(summary.feesThisMonth)} />
          <Tile label="Active partner logins" value={summary.activeLogins} />
          <Tile label="Partners (approved / pending)" value={`${summary.partners.approved || 0} / ${summary.partners.pending || 0}`} />
          <Tile label="Pending payouts" value={`${summary.pendingPayouts.count} · ${inr(summary.pendingPayouts.amount)}`} />
          <Tile label="Owed to partners, not yet in a payout" value={inr(summary.unsettled)} sub="Student paid − your fee − gateway charge" />
          <Tile label="Logins flagged for sharing" value={summary.flaggedLogins} />
          <Tile label="Possible duplicate accounts" value={dups.length} sub="Same device, 2+ accounts" />
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 420px), 1fr))", gap: 12, marginBottom: 20 }}>
        {data.partners.map((p) => (
          <div key={p.id} className="card" style={{ padding: 14, minWidth: 0 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: 16 }}>{p.brandName} <span style={{ color: "var(--text3)", fontWeight: 400, fontSize: 13 }}>({p.name})</span></div>
                <div style={{ fontSize: 13, wordBreak: "break-word" }}><a href={wa(p.phone, "")} target="_blank" rel="noreferrer">{p.phone}</a> · {p.email}</div>
                <div style={{ fontSize: 13, color: "var(--text2)" }}>
                  {p.platform || "—"}{p.followers ? ` · ${p.followers.toLocaleString("en-IN")} followers` : ""}{p.city ? ` · ${p.city}` : ""}
                  {p.channelUrl && <> · <a href={p.channelUrl} target="_blank" rel="noreferrer">channel ↗</a></>}
                </div>
                <div style={{ fontSize: 13, wordBreak: "break-all" }}>
                  <a href={p.portalUrl} target="_blank" rel="noreferrer" style={{ color: "var(--blue-mid)" }}>{p.portalUrl}</a>
                  {p.customDomain && <span> · {p.customDomain} {p.domainVerified ? "✅" : "(DNS not verified)"}</span>}
                </div>
              </div>
              <div style={{ textAlign: "right" }}><span className={`chip ${CHIP[p.status]}`}>{p.status}</span><div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>since {fmt(p.createdAt)}</div></div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, padding: "10px 0", borderTop: "1px solid var(--gray3)", borderBottom: "1px solid var(--gray3)", margin: "8px 0", fontSize: 13 }}>
              <Stat label="Students / active">{p.students} / {p.activeLogins}</Stat>
              <Stat label="Price · your fee">₹{p.studentPrice} · ₹{p.platformFee}</Stat>
              <Stat label="Payout">{p.payoutMode}</Stat>
              <Stat label="Your fees earned">{inr(p.feesEarned)}</Stat>
              <Stat label="Owed to partner">{inr(p.unsettled)}</Stat>
              <Stat label="UPI">{p.upiId || <span style={{ color: "var(--text3)", fontWeight: 400 }}>none</span>}</Stat>
            </div>
            {p.payoutMode === "split" && <div style={{ fontSize: 12, marginBottom: 6, color: p.razorpayAccountId ? "var(--green)" : "var(--red)" }}>Route: {p.razorpayAccountId || "no Route account yet (paid weekly till added)"}</div>}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {p.status !== "approved" && <button className="btn btn-green btn-sm" onClick={() => approve(p)}>Approve</button>}
              {p.status === "approved" && <button className="btn btn-outline btn-sm" onClick={() => window.confirm(`Suspend ${p.brandName}? Their portal goes offline.`) && update(p, { status: "suspended" })}>Suspend</button>}
              <button className="btn btn-outline btn-sm" onClick={() => impersonate(p)}>Open dashboard</button>
              <button className="btn btn-outline btn-sm" onClick={() => showPayments(p)}>{open === p.id ? "Hide payments" : "Payments"}</button>
              <button className="btn btn-outline btn-sm" onClick={() => ask(p, "Platform fee (₹ per login per month)", "platformFee", p.platformFee)}>Fee</button>
              <button className="btn btn-outline btn-sm" onClick={() => ask(p, "Payout mode: split / weekly / credits", "payoutMode", p.payoutMode)}>Mode</button>
              <button className="btn btn-outline btn-sm" onClick={() => ask(p, "Razorpay Route linked account id (acc_...)", "razorpayAccountId", p.razorpayAccountId)}>Route acc</button>
              <button className="btn btn-outline btn-sm" onClick={() => ask(p, "Portal sub-domain (slug)", "slug", p.slug)}>Slug</button>
            </div>
            {open === p.id && (
              <div style={{ background: "var(--gray2)", padding: 10, borderRadius: 8, marginTop: 10, fontSize: 13 }}>
                {payments.length === 0 ? "No payments yet." : payments.map((x) => (
                  <div key={x.id} style={{ padding: "8px 0", borderTop: "1px solid var(--gray3)" }}>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <b>{fmt(x.paidAt)}</b> · {x.kind}{x.kind === "student" ? ` · ${x.months} mo` : ` · ${x.months} logins`}
                      <span className={`chip ${CHIP[x.status] || ""}`}>{x.status}</span>
                      {x.status === "paid" && <button className="btn btn-outline btn-sm" style={{ marginLeft: "auto" }} onClick={() => refund(x)}>Refund</button>}
                    </div>
                    <div style={{ color: "var(--text2)" }}>Student paid {inr(x.amount)} − your fee {inr(x.platformFee)} − gateway {inr(x.gatewayFee)} = partner share <b>{inr(x.partnerShare)}</b></div>
                    <div style={{ color: "var(--text3)", fontSize: 12 }}>{x.payoutMode}{x.transferStatus ? ` · ${x.transferStatus}` : ""}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        {data.partners.length === 0 && <div className="card" style={{ color: "var(--text2)", wordBreak: "break-all" }}>No partners yet. Share the partner sign-up link: {consoleUrl()}</div>}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, marginRight: "auto" }}>Weekly payouts</h2>
          <select className="form-select" style={{ width: "auto" }} value={payoutStatus} onChange={(e) => setPayoutStatus(e.target.value)}><option value="pending">Pending</option><option value="paid">Paid</option></select>
          <button className="btn btn-outline btn-sm" disabled={busy} onClick={runPayouts}>Prepare payouts now</button>
        </div>
        {payouts.length === 0 ? <p style={{ color: "var(--text2)", fontSize: 14 }}>None.</p> : (
          <table style={{ width: "100%", fontSize: 13 }}><tbody>
            {payouts.map((p) => (
              <tr key={p.id} style={{ borderTop: "1px solid var(--gray3)" }}>
                <td style={{ padding: 6 }}><b>{p.partner.brandName}</b><br />{fmt(p.periodStart)} – {fmt(p.periodEnd)}</td>
                <td><b>{inr(p.amount)}</b></td>
                <td>{p.partner.upiId ? <>UPI <b>{p.partner.upiId}</b></> : p.partner.bankAccountNo ? <>{p.partner.bankAccountName} · {p.partner.bankAccountNo} · {p.partner.bankIfsc}</> : <span style={{ color: "var(--red)" }}>no payout details</span>}{p.partner.pan ? ` · PAN ${p.partner.pan}` : ""}</td>
                <td>{p.status === "paid" ? <>Paid {fmt(p.paidAt)} · {p.reference}</> : <button className="btn btn-green btn-sm" onClick={() => markPaid(p)}>Mark paid</button>}</td>
              </tr>
            ))}
          </tbody></table>
        )}
      </div>

      <div className="card">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Logins used on 4+ devices this week</h2>
        {flags.length === 0 ? <p style={{ color: "var(--text2)", fontSize: 14 }}>None.</p> : (
          <ul style={{ fontSize: 14, paddingLeft: 18 }}>
            {flags.map((f) => <li key={f.id}>{f.name} · {f.phone} · {f.devices} devices · {data.partners.find((p) => p.id === f.partnerId)?.brandName || "?"}{f.blockedAt ? " · blocked" : ""}</li>)}
          </ul>
        )}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 4 }}>Possible duplicate accounts</h2>
        <p style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Two or more accounts on one partner's portal used from the same phone or browser — often a second sign-up for another free trial. New accounts on a device that already had a trial now start without one.</p>
        {dups.length === 0 ? <p style={{ color: "var(--text2)", fontSize: 14 }}>None.</p> : (
          <ul style={{ fontSize: 14, paddingLeft: 18 }}>
            {dups.map((g) => <li key={g[0].id} style={{ marginBottom: 4 }}><b>{data.partners.find((p) => p.id === g[0].partnerId)?.brandName || "?"}</b>: {g.map((u) => `${u.name} (${u.phone}, joined ${fmt(u.joinedAt)}${u.blocked ? ", off" : ""})`).join(" ↔ ")}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
