import { useState, useEffect } from "react";
import { isAppMode, WEBSITE_URL } from "../../utils/appMode";
import { pushIsOn } from "../../utils/push";
import api from "../../lib/api";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import InstallPrompt from "../InstallPrompt";
import { isJunior, isJuniorFree, PUZZLES_URL } from "../../utils/plan";
const REKNOW_URL = import.meta.env.VITE_REKNOW_URL || "https://reknow.yneet.in";
import { isPortal, brand } from "../../utils/brand";

// Pages a white-label portal shows (tests and study tools — nothing that links
// to YNeet's own website, Shorts, referrals or community features).
const PORTAL_PATHS = new Set(["/", "/mock", "/all-india", "/quiz", "/practice", "/pyq", "/weightage", "/planner", "/leaderboard", "/biology", "/physics", "/chemistry", "/mistakes", "/profile", "/support"]);

// Free NEET tools from www.yneet.in, opened full screen inside the app (prices hidden).
const TOOL = (p, t) => `/explore/open?p=${encodeURIComponent(p)}&t=${encodeURIComponent(t)}`;

export default function Layout() {
  // During a mock test the bottom tab bar is hidden: the test has its own
  // Prev / Next bar there, and a stray tap shouldn't leave the exam.
  const inTest = /^\/(mock\/[^/]+\/start|pyq\/[^/]+\/test)/.test(useLocation().pathname);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);
  const [expiryNotice, setExpiryNotice] = useState(null); // null | { hoursLeft, endDate }
  const initials = user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "??";
  const streak = user?.streak?.current || 0;
  // Free Class 6–8 students only see the free pages (Home, Shorts, Quiz, Tests, Puzzles).
  const junior = isJuniorFree(user);
  const portal = isPortal();

  // Show a one-time-per-login popup if the subscription is in its final day.
  // sessionStorage means it won't nag on every page navigation within the same
  // login, but it WILL show again next time they log in (new browser session).
  useEffect(() => {
    const sub = user?.subscription;
    if (!sub?.endDate || sub.status !== "active") return;
    // Portal free trials are short by design: they get the trial banner instead.
    if (portal && sub.plan === "PARTNER_TRIAL") return;
    const end = new Date(sub.endDate);
    const hoursLeft = (end - new Date()) / (1000 * 60 * 60);
    if (hoursLeft > 0 && hoursLeft <= 24 && !sessionStorage.getItem("yneet_expiry_notice_shown")) {
      setExpiryNotice({ hoursLeft, endDate: end });
      sessionStorage.setItem("yneet_expiry_notice_shown", "1");
    }
  }, [user?.subscription?.endDate, user?.subscription?.status]);

  // If this device already has reminders on, re-link it to whoever is signed in now
  // (covers a shared phone, a re-install, or a subscription Chrome renewed).
  useEffect(() => {
    if (!user?.id || portal) return;
    pushIsOn().then(async (on) => {
      if (!on) return;
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = reg && (await reg.pushManager.getSubscription());
      if (sub) api.post("/push/subscribe", { subscription: sub.toJSON(), inApp: isAppMode }).catch(() => {});
    }).catch(() => {});
  }, [user?.id]);

  // Refer & Earn nudge: shown at most once per calendar day (per browser) to
  // encourage referrals. localStorage can be unavailable (private mode), so
  // every access is guarded and the popup simply doesn't show in that case.
  const [referralPopup, setReferralPopup] = useState(false);
  useEffect(() => {
    if (portal) return;
    try {
      const today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem("yneet_referral_popup_day") !== today) {
        localStorage.setItem("yneet_referral_popup_day", today);
        const t = setTimeout(() => setReferralPopup(true), 1500);
        return () => clearTimeout(t);
      }
    } catch { /* storage unavailable — skip the popup */ }
  }, []);

  const allTabs = [
    { to: "/",         label: "Dashboard", end: true },
    { to: "/mock",     label: "Mock Tests" },
    ...(isJunior(user) ? [] : [{ to: "/all-india", label: "All-India Mock" }]),
    { to: "/shorts",   label: "Shorts" },
    { to: "/quiz",     label: "Daily Quiz" },
    { to: "/practice", label: "Practice" },
    { to: "/pyq",      label: "PYQs" },
    { to: "/weightage", label: "Chapter Priority" },
    { to: TOOL("/neet-score-calculator", "Score Calculator"), label: "Score Calculator" },
    { to: TOOL("/neet-rank-predictor", "Rank Predictor"), label: "Rank Predictor" },
    { to: TOOL("/career-test", "Career Test"), label: "Career Test" },
    { to: TOOL("/neet-compare-colleges", "Compare Colleges"), label: "Compare Colleges" },
    { to: TOOL("/neet-registration", "Registration Guide"), label: "NEET Registration" },
    { to: TOOL("/neet-photo-resizer", "Photo Resizer"), label: "Photo Resizer" },
    { to: "/planner",  label: "Planner" },
    { to: "/leaderboard", label: "Leaderboard" }, 
    { to: "/sprint",   label: "60-Second Sprint" },
    { to: "/maps",     label: "Concept Maps" },
    { to: "/zoom",     label: "Zoom Map" },
    { href: REKNOW_URL, label: "ReKnow" },
    { to: "/teaser",   label: "Brain Teaser" },
    { to: "/ask",      label: "Ask a Doubt" },
    { to: "/biology",  label: "Biology" },
    { to: "/physics",  label: "Physics" },
    { to: "/chemistry",label: "Chemistry" },
    { to: "/mistakes", label: "Mistakes" },
    { to: "/referral", label: "Refer & Earn" },
    { to: "/help", label: "Help & FAQ", icon: "❓" },
  ];

  const juniorTabs = [
    { to: "/",       label: "Home", end: true },
    { to: "/shorts", label: "Shorts" },
    { to: "/quiz",   label: "Daily Quiz" },
    { to: "/mock",   label: "Tests" },
    { href: PUZZLES_URL, label: "Daily Puzzles" },
    { href: REKNOW_URL, label: "ReKnow" },
    { to: "/sprint", label: "60-Second Sprint" },
    { to: "/teaser", label: "Brain Teaser" },
    { to: "/ask",    label: "Ask a Doubt" },
    { to: "/referral", label: "Refer & Earn" },
    { to: "/help",   label: "Help & FAQ" },
  ];
  const tabs = portal
    ? [...allTabs.filter(t => PORTAL_PATHS.has(t.to) && t.to !== "/help"), { to: "/support", label: "Support" }]
    : junior ? juniorTabs : allTabs;

  const allMobileTabs = [
    { to: "/",         label: "Home",      icon: "🏠", end: true },
    { to: "/mock",     label: "Tests",     icon: "📝" },
    { to: "/shorts",   label: "Shorts",    icon: "🎬" },
    { to: "/quiz",     label: "Quiz",      icon: "⚡" },
    { to: "/practice", label: "Practice",  icon: "📖" },
  ];

  const juniorMobileTabs = [
    { to: "/",       label: "Home",    icon: "🏠", end: true },
    { to: "/shorts", label: "Shorts",  icon: "🎬" },
    { to: "/quiz",   label: "Quiz",    icon: "⚡" },
    { to: "/mock",   label: "Tests",   icon: "📝" },
    { href: PUZZLES_URL, label: "Puzzles", icon: "🧩" },
  ];
  const portalMobileTabs = [
    { to: "/",         label: "Home",      icon: "🏠", end: true },
    { to: "/mock",     label: "Tests",     icon: "📝" },
    { to: "/quiz",     label: "Quiz",      icon: "⚡" },
    { to: "/practice", label: "Practice",  icon: "📖" },
    { to: "/pyq",      label: "PYQs",      icon: "📅" },
  ];
  const mobileTabs = portal ? portalMobileTabs : junior ? juniorMobileTabs : allMobileTabs;

  // Everything that doesn't fit in the 5-slot bottom bar lives behind "More".
  // Every free page from the website (Explore screen), in the Play Store app and
  // in the browser alike, so students never have to leave app.yneet.in for them.
  const freeLink = [{ to: "/explore", label: "Free resources", icon: "📚" }];
  const portalMore = [
    { to: "/all-india", label: "All-India Mock (Sun)", icon: "🏆" },
    { to: "/biology",   label: "Biology Flashcards", icon: "🧬" },
    { to: "/physics",   label: "Physics Formulas",   icon: "⚛️" },
    { to: "/chemistry", label: "Chemistry Hub",      icon: "🧪" },
    { to: "/mistakes",  label: "Mistake Notebook",   icon: "❌" },
    { to: "/weightage", label: "Chapter Priority",   icon: "🎯" },
    { to: "/planner",   label: "Study Planner",      icon: "🗓️" },
    { to: "/leaderboard", label: "Leaderboard",      icon: "🏆" },
    { to: "/pricing",   label: "My Plan",            icon: "💳" },
    { to: "/profile",   label: "Profile",            icon: "👤" },
    { to: "/support",   label: "Support",            icon: "💬" },
  ];
  const moreLinks = portal ? portalMore : junior ? [
    ...freeLink,
    { href: REKNOW_URL, label: "ReKnow: rediscover concepts", icon: "💡" },
    { to: "/referral", label: "Refer & Earn", icon: "🎁" },
    { to: "/profile", label: "Profile",    icon: "👤" },
    { to: "/help",    label: "Help & FAQ", icon: "❓" },
  ] : [
    ...(isJunior(user) ? [] : [{ to: "/all-india", label: "All-India Mock (Sun)", icon: "🏆" }]),
    { to: "/zoom",      label: "Zoom Map (Bio, Chem, Phy)", icon: "🔍" },
    { href: REKNOW_URL, label: "ReKnow: rediscover concepts", icon: "💡" },
    { to: "/pyq",        label: "Previous Year Qs",   icon: "📅" },
    { to: "/biology",   label: "Biology Flashcards", icon: "🧬" },
    { to: "/physics",   label: "Physics Formulas",   icon: "⚛️" },
    { to: "/chemistry", label: "Chemistry Hub",      icon: "🧪" },
    { to: "/mistakes",  label: "Mistake Notebook",   icon: "❌" },
    { to: "/weightage", label: "Chapter Priority",   icon: "🎯" },
    { to: TOOL("/neet-score-calculator", "Score Calculator"), label: "Score Calculator", icon: "🧮" },
    { to: TOOL("/neet-rank-predictor", "Rank Predictor"), label: "Rank Predictor", icon: "📈" },
    { to: TOOL("/career-test", "Career Test"), label: "Career Test", icon: "🧭" },
    { to: TOOL("/neet-compare-colleges", "Compare Colleges"), label: "Compare Colleges", icon: "⚖️" },
    { to: TOOL("/neet-registration", "Registration Guide"), label: "NEET Registration", icon: "📝" },
    { to: TOOL("/neet-photo-resizer", "Photo Resizer"), label: "Photo Resizer", icon: "📷" },
    { to: "/planner",   label: "Study Planner",      icon: "🗓️" },
    { to: "/leaderboard", label: "Leaderboard",      icon: "🏆" },
    { to: "/referral",  label: "Refer & Earn",       icon: "🎁" },
    ...freeLink,
    { to: "/profile",   label: "Profile",            icon: "👤" },
    ...(user?.role === "admin" ? [{ to: "/admin", label: "Admin Panel", icon: "⚙️" }] : []),
  ];

  return (
    <>
      {!inTest && !portal && <InstallPrompt />}
      <nav className="app-nav">
        {portal
          ? <div className="nav-logo" style={{ display: "flex", alignItems: "center", gap: 8 }}>{brand().logoUrl && <img src={brand().logoUrl} alt="" style={{ height: 30, width: 30, objectFit: "contain", borderRadius: 6 }} />}<span>{brand().name}</span></div>
          : isAppMode
          ? <div className="nav-logo">YNeet 🎯</div>
          : <a href={WEBSITE_URL} className="nav-logo" title="Go to the YNeet website (yneet.in)" style={{ textDecoration: "none" }}>YNeet 🎯</a>}
        <div className="nav-tabs">
          {tabs.map(t => t.href ? (
            <a key={t.href} href={t.href} target="_blank" rel="noreferrer"><button className="nav-tab">{t.label} ↗</button></a>
          ) : (
            <NavLink key={t.to} to={t.to} end={t.end}>
              {({ isActive }) => (
                <button className={`nav-tab${isActive ? " active" : ""}`}>{t.label}</button>
              )}
            </NavLink>
          ))}
        </div>
        <div className="nav-right">
          {streak > 0 && <span className="streak-badge">🔥 {streak}</span>}
          {user?.role === "admin" && (
            <button className="btn btn-outline btn-sm" onClick={() => navigate("/admin")}>⚙️ Admin</button>
          )}
          {!isAppMode && !portal && <a href={WEBSITE_URL} className="btn btn-outline btn-sm nav-website" title="Go to the YNeet website">🌐 yneet.in</a>}
          <button className="avatar" onClick={() => navigate("/profile")} title="Profile">{initials}</button>
          <button className="btn btn-outline btn-sm" onClick={logout}>Logout</button>
        </div>
      </nav>

      {user?.verification?.required && !user?.verification?.blocked && (
        <div style={{ background: "#ecfdf5", borderBottom: "1px solid #a7f3d0", padding: "10px 16px", display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", justifyContent: "center", fontSize: 14 }}>
          <span>📱 Confirm your WhatsApp number to keep your free trial{user.verification.deadline ? ` — ${Math.max(0, Math.ceil((new Date(user.verification.deadline) - Date.now()) / 864e5))} day(s) left` : ""}.</span>
          <button className="btn btn-sm" style={{ background: "#25D366", color: "#fff", border: "none", fontWeight: 700 }} onClick={() => navigate("/verify")}>Verify now</button>
        </div>
      )}

      {portal && user?.subscription?.plan === "PARTNER_TRIAL" && user.subscription.status === "active" && new Date(user.subscription.endDate) > new Date() && (
        <div style={{ background: "var(--blue-light)", borderBottom: "1px solid var(--gray3)", padding: "8px 14px", display: "flex", gap: 10, alignItems: "center", justifyContent: "center", flexWrap: "wrap", fontSize: 14 }}>
          <span>🎉 <b>Free trial</b> — full access till {new Date(user.subscription.endDate).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
          <button className="btn btn-blue btn-sm" onClick={() => navigate("/pricing")}>Choose a plan</button>
        </div>
      )}
      {!portal && !junior && !inTest && user?.subscription?.plan === "TRIAL_30D" && user.subscription.status === "active" && new Date(user.subscription.endDate) > new Date() && (() => {
        // Free 7-day trial countdown, on every page. India calendar days, so it
        // matches the "ends tomorrow" WhatsApp / email reminders.
        const ist = (d) => new Date(new Date(d).getTime() + 5.5 * 3600e3).toISOString().slice(0, 10);
        const left = Math.round((Date.parse(ist(user.subscription.endDate)) - Date.parse(ist(Date.now()))) / 864e5);
        const urgent = left <= 2;
        return (
          <div style={{ background: urgent ? "#fff7ed" : "var(--blue-light)", borderBottom: `1px solid ${urgent ? "#fed7aa" : "var(--gray3)"}`, padding: "8px 14px", display: "flex", gap: 10, alignItems: "center", justifyContent: "center", flexWrap: "wrap", fontSize: 14 }}>
            <span>⏳ <b>Free trial: {left <= 0 ? "last day today" : left === 1 ? "ends tomorrow" : `${left} days left`}</b>{left > 2 ? " · take a full mock test while everything is open" : " · your tests and notes stay saved"}</span>
            {!isAppMode && <button className="btn btn-blue btn-sm" onClick={() => navigate("/pricing")}>See plans</button>}
          </div>
        );
      })()}
      <div className="page-content">
        <Outlet />
      </div>

      {expiryNotice && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#fff", borderRadius: 18, padding: 28, maxWidth: 380, width: "100%", textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,.3)" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>⏰</div>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Your plan ends today!</h2>
            <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.5, marginBottom: 20 }}>
              Your subscription expires at {expiryNotice.endDate.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })} today ({expiryNotice.endDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}).
              {isAppMode ? "After that, mock tests, quizzes, flashcards and formulas will be locked until your plan is active again." : "Renew now to keep access to mock tests, quizzes, flashcards and formulas without interruption."}
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              {isAppMode ? (
                <button className="btn btn-blue" onClick={() => setExpiryNotice(null)}>OK</button>
              ) : (
                <>
                  <button className="btn btn-outline" onClick={() => setExpiryNotice(null)}>Later</button>
                  <button className="btn btn-blue" onClick={() => { setExpiryNotice(null); navigate("/pricing"); }}>Renew Now</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {referralPopup && !expiryNotice && !portal && (
        <div onClick={() => setReferralPopup(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 90, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 18, padding: 28, maxWidth: 380, width: "100%", textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,.3)" }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>🎁</div>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Get 15 days of YNeet free!</h2>
            <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.5, marginBottom: 20 }}>
              Every friend who joins with your link and confirms their WhatsApp number gets you 15 days free. 2 friends = 1 month. Your friends get 14 days free too.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button className="btn btn-outline" onClick={() => setReferralPopup(false)}>Maybe later</button>
              <button className="btn btn-blue" onClick={() => { setReferralPopup(false); navigate("/referral"); }}>Refer &amp; Earn</button>
            </div>
          </div>
        </div>
      )}

      {moreOpen && (
        <div
          onClick={() => setMoreOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 60 }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "#fff", borderRadius: "20px 20px 0 0", padding: "10px 8px calc(env(safe-area-inset-bottom, 0px) + 10px)", boxShadow: "0 -8px 24px rgba(0,0,0,.12)" }}
          >
            <div style={{ width: 36, height: 4, background: "var(--gray3)", borderRadius: 2, margin: "6px auto 14px" }} />
            {!isAppMode && !portal && (
              <a href={WEBSITE_URL} style={{ textDecoration: "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", fontSize: 15, fontWeight: 600, color: "var(--text)" }}>
                  <span style={{ fontSize: 20 }}>🌐</span>
                  YNeet website (yneet.in)
                </div>
              </a>
            )}
            {moreLinks.map(l => l.href ? (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" onClick={() => setMoreOpen(false)} style={{ textDecoration: "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", fontSize: 15, fontWeight: 600, color: "var(--text)" }}>
                  <span style={{ fontSize: 20 }}>{l.icon}</span>
                  {l.label} ↗
                </div>
              </a>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMoreOpen(false)}
                style={{ textDecoration: "none" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", fontSize: 15, fontWeight: 600, color: "var(--text)" }}>
                  <span style={{ fontSize: 20 }}>{l.icon}</span>
                  {l.label}
                </div>
              </NavLink>
            ))}
          </div>
        </div>
      )}

      {!inTest && <nav className="mobile-bottom-nav">
        {mobileTabs.map(t => t.href ? (
          <a key={t.href} href={t.href} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>
            <button className="mob-tab"><span>{t.icon}</span><span>{t.label}</span></button>
          </a>
        ) : (
          <NavLink key={t.to} to={t.to} end={t.end}>
            {({ isActive }) => (
              <button className={`mob-tab${isActive ? " active" : ""}`}>
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            )}
          </NavLink>
        ))}
        <button className="mob-tab" onClick={() => setMoreOpen(true)}>
          <span>☰</span>
          <span>More</span>
        </button>
      </nav>}
    </>
  );
}
