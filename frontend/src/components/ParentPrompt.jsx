import { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { isAppMode } from "../utils/appMode";

// Dashboard cards that bring parents in:
//  1. No parent WhatsApp saved yet → ask for it (free weekly report + alerts).
//     "Not now" hides it for 14 days.
//  2. Trial/plan ending soon or ended → "Ask parent to pay": opens WhatsApp with this
//     week's progress and a payment link the parent opens without logging in.
//     Never shown inside the Play Store app (no payment links there, see utils/appMode.js).
const DISMISS_KEY = "yneet_parent_prompt_dismissed";
const dismissedRecently = () => { try { return Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < 14 * 864e5; } catch { return false; } };
const JUNIOR = ["6th", "7th", "8th"];

export function useParentPayLink(enabled) {
  const [link, setLink] = useState(null);
  useEffect(() => {
    if (!enabled || isAppMode) return;
    api.get("/user/parent-pay-link").then((r) => setLink(r.data)).catch(() => {});
  }, [enabled]);
  // Built before the tap, so the browser opens WhatsApp straight away (no pop-up blocking).
  const href = link ? `https://wa.me/${link.parentPhone ? `91${String(link.parentPhone).slice(-10)}` : ""}?text=${encodeURIComponent(link.text)}` : null;
  return { href, url: link?.url };
}

export function AskParentButton({ style, label = "📲 Ask parent to pay" }) {
  const { href } = useParentPayLink(true);
  if (isAppMode || !href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="btn" style={{ background: "#25D366", color: "#fff", fontWeight: 700, textDecoration: "none", ...style }}>
      {label}
    </a>
  );
}

export default function ParentPrompt() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(null); // null = loading, "" = none
  const [num, setNum] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [hidden, setHidden] = useState(dismissedRecently());

  useEffect(() => {
    api.get("/user/parent-phone").then((r) => setSaved(r.data.parentPhone || "")).catch(() => setSaved(null));
  }, []);

  const sub = user?.subscription;
  const free = JUNIOR.includes(user?.profile?.class);
  const end = sub?.endDate ? new Date(sub.endDate) : null;
  const active = sub?.status === "active" && end && end > new Date();
  const daysLeft = active ? Math.ceil((end - new Date()) / 864e5) : 0;
  const trial = String(sub?.plan || "").startsWith("TRIAL");
  const hadPlan = !!sub?.startDate;
  const ending = !free && !isAppMode && ((active && daysLeft <= (trial ? 2 : 7)) || (!active && hadPlan));

  const save = async () => {
    const d = num.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(d)) { setMsg("Enter your parent's 10-digit WhatsApp number."); return; }
    setBusy(true); setMsg("");
    try {
      const { data } = await api.put("/user/parent-phone", { parentPhone: d });
      setSaved(data.parentPhone || d);
      setMsg("Saved! Your parent will get your weekly report on WhatsApp.");
    } catch (e) { setMsg(e?.response?.data?.message || "Couldn't save. Try again."); }
    setBusy(false);
  };
  const notNow = () => { try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {} setHidden(true); };

  return (
    <>
      {ending && (
        <div className="card mb-4" style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", borderLeft: "4px solid #25D366" }}>
          <span style={{ fontSize: 14 }}>
            <strong>{active ? `⏳ Your ${trial ? "free trial" : "plan"} ends in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.` : `⏳ Your ${trial ? "free trial" : "plan"} has ended.`}</strong>{" "}
            Send your parent your progress and a safe payment link on WhatsApp.
          </span>
          <AskParentButton />
        </div>
      )}

      {saved === "" && !hidden && (
        <div className="card mb-4" style={{ borderLeft: "4px solid var(--blue-mid)" }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>👨‍👩‍👧 Free weekly WhatsApp report for your parents</div>
          <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 10 }}>
            Your parent gets your study days, test scores and the chapters to work on every week, and a reminder if you miss a few days.
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input className="form-input" type="tel" inputMode="numeric" placeholder="Parent's WhatsApp number" value={num} onChange={(e) => setNum(e.target.value)} style={{ flex: "1 1 180px", minWidth: 0 }} />
            <button className="btn btn-blue" disabled={busy} onClick={save}>{busy ? "Saving..." : "Save"}</button>
            <button className="btn btn-outline" onClick={notNow}>Not now</button>
          </div>
          {msg && <div style={{ fontSize: 12.5, marginTop: 8, color: msg.startsWith("Saved") ? "var(--green)" : "var(--red)" }}>{msg}</div>}
        </div>
      )}
      {saved && msg.startsWith("Saved") && (
        <div className="card mb-4" style={{ fontSize: 13.5, color: "var(--green)" }}>✅ {msg}</div>
      )}
    </>
  );
}
