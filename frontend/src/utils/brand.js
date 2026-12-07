// White-label partner portals.
//
// On a partner's domain the backend serves this same app with the partner's
// brand embedded in index.html (<script id="portal-brand">). Then:
//   mode "portal"  → a partner's branded student portal (no YNeet anywhere)
//   mode "console" → the partner console (neutral platform name)
//   mode "yneet"   → the normal YNeet app
// For local testing, open the app with ?partner=<slug> (or ?partner=partners
// for the console); the choice is kept for the browser tab.
const DEV_KEY = "portal_slug";
let state = { mode: "yneet" };

const devApiBase = () => import.meta.env.VITE_API_URL || "/api/v1";

export async function loadBrand() {
  const el = typeof document !== "undefined" && document.getElementById("portal-brand");
  if (el) {
    try { state = { ...JSON.parse(el.textContent), dev: false }; } catch { /* keep YNeet */ }
    return state;
  }
  let slug = null;
  try {
    const q = new URLSearchParams(window.location.search).get("partner");
    if (q === "off") sessionStorage.removeItem(DEV_KEY);
    else if (q) sessionStorage.setItem(DEV_KEY, q);
    slug = sessionStorage.getItem(DEV_KEY);
  } catch { /* storage unavailable */ }
  if (!slug) return state;
  if (slug === "partners") { state = { mode: "console", platformName: "NEET Partner Portal", dev: true, slug }; return state; }
  try {
    const r = await fetch(`${devApiBase()}/portal/brand`, { headers: { "X-Portal-Slug": slug } });
    const d = await r.json();
    state = r.ok && d.brand ? { mode: "portal", brand: d.brand, dev: true, slug } : { mode: "missing", dev: true, slug };
  } catch {
    state = { mode: "missing", dev: true, slug };
  }
  return state;
}

export const isPortal = () => state.mode === "portal";
export const isConsole = () => state.mode === "console";
export const isWhiteLabel = () => state.mode !== "yneet";
export const portalMissing = () => state.mode === "missing";
export const brand = () => state.brand || null;
export const platformName = () => state.platformName || "NEET Partner Portal";
// Who operates the platform (legal pages, contact). Set on the backend with PORTAL_LEGAL_* env vars.
export const legal = () => ({ platform: platformName(), name: platformName(), ...(state.legal || state.brand?.legal || {}) });

// The name students see: the partner's brand on a portal, YNeet otherwise.
export const brandName = () => (isPortal() ? state.brand.name : isConsole() ? platformName() : "YNeet");

// On a served portal the API is on the same origin; in local testing the
// partner is picked with X-Portal-Slug.
export const apiBase = () => (isWhiteLabel() && !state.dev ? "/api/v1" : devApiBase());
export const portalHeaders = () => (state.dev && state.slug ? { "X-Portal-Slug": state.slug } : {});

// Colours + page title for the portal.
export function applyBrandToPage() {
  const root = document.documentElement;
  if (isPortal()) {
    const c = /^#[0-9a-f]{6}$/i.test(state.brand.primaryColor || "") ? state.brand.primaryColor : "#2563eb";
    root.style.setProperty("--blue-mid", c);
    root.style.setProperty("--blue", shade(c, -0.35));
    root.style.setProperty("--blue-light", mix(c, 0.85));
    root.style.setProperty("--purple", shade(c, -0.15));
    root.style.setProperty("--purple-light", mix(c, 0.9));
    document.title = `${state.brand.name} — NEET Test Series`;
  } else if (isConsole()) {
    document.title = platformName();
  }
}

function hex(c) { return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
function toHex(rgb) { return "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
function shade(c, f) { return toHex(hex(c).map((v) => (f < 0 ? v * (1 + f) : v + (255 - v) * f))); }
function mix(c, f) { return toHex(hex(c).map((v) => v + (255 - v) * f)); }

// A stable id for this browser, for spotting logins shared across many devices.
export function deviceId() {
  try {
    let id = localStorage.getItem("portal_device");
    if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, ""); localStorage.setItem("portal_device", id); }
    return id;
  } catch { return ""; }
}
