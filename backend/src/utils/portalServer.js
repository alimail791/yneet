// Serves white-label partner portals from this backend.
//
// Every partner host (<slug>.PORTAL_BASE_DOMAIN, a partner's own verified
// domain, and the partner console host) points at this service. For those
// hosts this middleware returns the normal YNeet web app, but:
//   • index.html is rewritten with the partner's name, colour and icon, the
//     Google tag removed, and the brand embedded as JSON (no "YNeet" anywhere);
//   • /assets/* are fetched from PORTAL_APP_ORIGIN (the YNeet app's host) and
//     re-served from the partner's own domain, so no yneet.in URL appears;
//   • /api/* stays on the same origin, so the browser never calls a YNeet host.
// Requests for normal YNeet hosts fall straight through to the API routes.
const axios = require("axios");
const P = require("./partners");

const HTML_TTL = 5 * 60 * 1000;
let htmlCache = { at: 0, html: null };
const assets = new Map(); // path → { buf, type }
let assetBytes = 0;
const ASSET_CAP = 80 * 1024 * 1024;

const origin = () => String(process.env.PORTAL_APP_ORIGIN || "").replace(/\/$/, "");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const jsonForHtml = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

async function appHtml() {
  if (htmlCache.html && Date.now() - htmlCache.at < HTML_TTL) return htmlCache.html;
  let r = await axios.get(`${origin()}/index.html`, { responseType: "text", timeout: 10000, headers: { "Cache-Control": "no-cache" }, validateStatus: () => true });
  if (r.status !== 200 || !/<div id="root">/.test(String(r.data))) r = await axios.get(`${origin()}/`, { responseType: "text", timeout: 10000, headers: { "Cache-Control": "no-cache" } });
  htmlCache = { at: Date.now(), html: String(r.data) };
  return htmlCache.html;
}

function brandHtml(html, { title, description, themeColor, injected, robots = "noindex, nofollow", extraHead = "" }) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (s) => (/googletagmanager|gtag\(|dataLayer/.test(s) ? "" : s))
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<meta\s+name="robots"[^>]*>/i, `<meta name="robots" content="${robots}" />`)
    .replace(/<meta\s+name="theme-color"[^>]*>/i, `<meta name="theme-color" content="${esc(themeColor)}" />`)
    .replace(/<meta\s+name="apple-mobile-web-app-title"[^>]*>/i, `<meta name="apple-mobile-web-app-title" content="${esc(title)}" />`)
    .replace(/<link\s+rel="(icon|apple-touch-icon)"[^>]*>/gi, "")
    .replace(/<\/head>/i, `<link rel="icon" href="/favicon.ico" />\n<link rel="apple-touch-icon" href="/favicon.ico" />\n<script id="portal-brand" type="application/json">${jsonForHtml(injected)}</script>\n${extraHead}</head>`);
}

function page(res, status, title, text) {
  res.status(status).type("html").send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(title)}</title></head><body style="font-family:-apple-system,Segoe UI,sans-serif;display:flex;min-height:90vh;align-items:center;justify-content:center;color:#0f172a"><div style="text-align:center;max-width:380px;padding:24px"><h1 style="font-size:22px">${esc(title)}</h1><p style="color:#475569">${esc(text)}</p></div></body></html>`);
}

async function serveAsset(req, res) {
  const path = req.path;
  if (!/^\/assets\/[\w.\-]+$/.test(path)) return res.status(404).end();
  let hit = assets.get(path);
  if (!hit) {
    const r = await axios.get(`${origin()}${path}`, { responseType: "arraybuffer", timeout: 20000, validateStatus: () => true });
    if (r.status !== 200) return res.status(404).end();
    hit = { buf: Buffer.from(r.data), type: r.headers["content-type"] || "application/octet-stream" };
    if (assetBytes + hit.buf.length < ASSET_CAP) { assets.set(path, hit); assetBytes += hit.buf.length; }
  }
  res.set("Cache-Control", "public, max-age=31536000, immutable").type(hit.type).send(hit.buf);
}

function serveFavicon(partner, res) {
  const logo = partner?.logoUrl || "";
  const m = /^data:(image\/[\w+.-]+);base64,(.+)$/.exec(logo);
  if (m) return res.set("Cache-Control", "public, max-age=3600").type(m[1]).send(Buffer.from(m[2], "base64"));
  if (/^https:\/\//.test(logo)) return res.redirect(302, logo);
  // A plain coloured letter, so the browser never falls back to a YNeet icon.
  const letter = esc((partner?.brandName || "N").trim().charAt(0).toUpperCase());
  const color = P.hexColor(partner?.primaryColor) || "#2563eb";
  res.set("Cache-Control", "public, max-age=3600").type("image/svg+xml")
    .send(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="44" font-family="Arial,sans-serif" font-size="36" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text></svg>`);
}

function manifest(partner, res) {
  const name = partner ? partner.brandName : P.cfg.platformName();
  res.type("application/manifest+json").send(JSON.stringify({
    name, short_name: name.slice(0, 12), id: "/", start_url: "/", scope: "/", display: "standalone",
    background_color: "#ffffff", theme_color: P.hexColor(partner?.primaryColor) || "#2563eb",
    icons: [{ src: "/favicon.ico", sizes: "any", type: partner?.logoUrl?.startsWith("data:image/png") ? "image/png" : "image/svg+xml" }],
  }));
}

// Partner host: the landing page is meant to be found on Google by NEET
// YouTubers, Instagram pages and teachers looking to start a test series.
const CONSOLE_PUBLIC = new Set(["/", "/apply", "/agreement", "/terms", "/privacy", "/refund-policy", "/shipping-policy", "/contact"]);
const consoleTitle = () => `${P.cfg.platformName()} — Launch your own NEET test series under your brand`;
const consoleDesc = () => "Start your own branded NEET mock test series in 1 day: 1,200+ tests, PYQs and rank analysis under your name, logo and price. For NEET YouTubers, Instagram pages, coaching centres and tutors. Free to join.";
function consoleSeoHead(host, path) {
  const url = `https://${host}${path === "/" ? "/" : path}`;
  const name = P.cfg.platformName();
  const ld = {
    "@context": "https://schema.org", "@type": "WebSite", name, url: `https://${host}/`,
    description: consoleDesc(),
    publisher: { "@type": "Organization", name, url: `https://${host}/` },
  };
  return [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(name)}" />`,
    `<meta property="og:title" content="${esc(consoleTitle())}" />`,
    `<meta property="og:description" content="${esc(consoleDesc())}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(consoleTitle())}" />`,
    `<meta name="twitter:description" content="${esc(consoleDesc())}" />`,
    process.env.PORTAL_GOOGLE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.PORTAL_GOOGLE_VERIFICATION)}" />` : "",
    `<script type="application/ld+json">${jsonForHtml(ld)}</script>`,
    // Readable without JavaScript too (some crawlers and link previews).
    `<noscript><h1>${esc(name)}: launch your own NEET test series under your brand</h1><p>${esc(consoleDesc())}</p><p><a href="/apply">Become a partner</a></p></noscript>`,
  ].filter(Boolean).join("\n") + "\n";
}

module.exports = function portalServer() {
  return async (req, res, next) => {
    try {
      if (req.path.startsWith("/api/") || req.path === "/health") return next();
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      const r = await P.resolveHost(req.hostname);
      if (!r) return next();
      res.set("X-Content-Type-Options", "nosniff").set("Referrer-Policy", "strict-origin-when-cross-origin");
      if (r.kind === "missing") return page(res, 404, "Portal not found", "Check the link and try again.");
      if (!origin()) return page(res, 503, "Coming soon", "This portal is being set up.");

      const partner = r.kind === "partner" ? r.partner : null;
      if (partner && partner.status !== "approved") return page(res, 503, partner.brandName, "This portal is not live yet. Please check back soon.");

      if (req.path.startsWith("/assets/")) return serveAsset(req, res);
      if (req.path === "/manifest.webmanifest") return manifest(partner, res);
      if (req.path === "/favicon.ico") return serveFavicon(partner || { brandName: P.cfg.platformName() }, res);
      if (req.path === "/robots.txt") {
        // Partner host: landing page indexable; student portals stay out of search.
        // Google must reach the sitemap and the JS/CSS in /assets to render the landing page.
        if (!partner) return res.type("text/plain").send(`User-agent: *\nDisallow: /admin\nDisallow: /dashboard\nDisallow: /login\nDisallow: /forgot\nDisallow: /api/\nAllow: /\nSitemap: https://${req.hostname}/sitemap.xml\n`);
        return res.type("text/plain").send("User-agent: *\nDisallow: /\n");
      }
      if (req.path === "/sitemap.xml" && !partner) {
        const day = new Date().toISOString().slice(0, 10);
        return res.type("application/xml").send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/apply", "/agreement", "/terms", "/privacy", "/refund-policy", "/shipping-policy", "/contact"].map((p, i) => `  <url><loc>https://${req.hostname}${p}</loc><lastmod>${day}</lastmod><priority>${i ? "0.6" : "1.0"}</priority></url>`).join("\n")}\n</urlset>\n`);
      }
      // Replace any service worker the browser has for this origin with one that removes itself.
      if (req.path === "/sw.js") return res.type("application/javascript").set("Cache-Control", "no-cache").send("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',()=>self.registration.unregister());");
      if (/\.[a-z0-9]{2,5}$/i.test(req.path)) return res.status(404).end();

      const html = await appHtml();
      const injected = partner
        ? { mode: "portal", brand: P.brandView(partner) }
        : { mode: "console", platformName: P.cfg.platformName(), legal: P.cfg.legal() };
      const publicConsole = !partner && CONSOLE_PUBLIC.has(req.path);
      const title = partner ? `${partner.brandName} — NEET Test Series` : publicConsole ? consoleTitle() : P.cfg.platformName();
      res.set("Cache-Control", "no-cache").type("html").send(brandHtml(html, {
        title,
        description: partner ? `${partner.brandName}: mock tests, chapter tests, PYQs and analysis for NEET.` : consoleDesc(),
        robots: publicConsole ? "index, follow" : "noindex, nofollow",
        extraHead: publicConsole ? consoleSeoHead(req.hostname, req.path) : "",
        themeColor: P.hexColor(partner?.primaryColor) || "#2563eb",
        injected,
      }));
    } catch (err) {
      console.error("portal server error:", err.message);
      page(res, 502, "Temporarily unavailable", "Please try again in a minute.");
    }
  };
};
