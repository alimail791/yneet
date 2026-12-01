// HTML for one 1080×1350 (4:5) feed poster — the tallest size Instagram's feed
// shows uncropped, and it works on a Facebook Page too. Colours and fonts follow
// each site's own brand (YNeet: navy/amber/teal; ClassCoach: cream/rust).

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const rich = (s) => esc(s).replace(/\*([\s\S]+?)\*/g, (_, x) => `<em>${x.replace(/\n/g, "</em><br><em>")}</em>`).replace(/\n/g, "<br>");

const THEMES = {
  yneet: {
    fonts: "family=Space+Grotesk:wght@600;700&family=Inter:wght@500;600;700",
    head: '"Space Grotesk", Inter, sans-serif', body: 'Inter, "Noto Sans", sans-serif',
    bg: "linear-gradient(155deg, #14213D 0%, #1F3059 58%, #12A594 135%)",
    ink: "#FBFAF7", accent: "#F2A93B", soft: "#FCE3B6", card: "#FBFAF7", cardInk: "#14213D", tick: "#12A594",
    brand: '<span class="logo">Y<b>Neet</b></span>',
  },
  classcoach: {
    fonts: "family=Karla:wght@500;600;700;800&family=Newsreader:opsz,wght@6..72,500;6..72,600;6..72,700",
    head: "Newsreader, Georgia, serif", body: 'Karla, "Noto Sans", sans-serif',
    bg: "linear-gradient(160deg, #F6F2EA 0%, #FBF6EE 55%, #F5E6D3 120%)",
    ink: "#211C15", accent: "#B4501C", soft: "#8C3C13", card: "#211C15", cardInk: "#FBF6EE", tick: "#E07A3F",
    brand: '<span class="mark">C</span><span class="logo">ClassCoach</span>',
  },
};

export function posterHtml(p) {
  const t = THEMES[p.site];
  const reg = '"Noto Sans Tamil", "Noto Sans Devanagari"';
  return `<!doctype html><html lang="${p.lang || "en"}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?${t.fonts}${p.lang ? "&family=Noto+Sans+Tamil:wght@500;600;700;800&family=Noto+Sans+Devanagari:wght@500;600;700;800" : ""}&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1350px; overflow: hidden; }
  body { font-family: ${p.lang ? `${reg}, ${t.body}` : t.body}; color: ${t.ink}; background: ${t.bg}; position: relative; }
  body::after { content: ""; position: absolute; width: 620px; height: 620px; border-radius: 50%; right: -220px; top: -200px;
    background: ${t.accent}; opacity: .12; }
  .wrap { position: absolute; inset: 0; padding: 70px 76px 64px; display: flex; flex-direction: column; z-index: 1; }
  .top { display: flex; align-items: center; gap: 18px; }
  .logo { font-family: ${t.head}, sans-serif; font-weight: 700; font-size: 54px; letter-spacing: -1px; }
  .logo b { color: ${t.accent}; }
  .mark { width: 64px; height: 64px; border-radius: 50%; background: ${t.accent}; color: #FBF6EE; display: grid; place-items: center;
    font-family: ${t.head}; font-size: 38px; font-weight: 600; }
  .aud { margin-left: auto; background: ${t.accent}; color: ${p.site === "yneet" ? "#14213D" : "#FBF6EE"}; font-weight: 700; font-size: 28px;
    padding: 12px 26px; border-radius: 999px; white-space: nowrap; }
  .label { margin-top: 58px; font-size: 28px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: ${t.soft}; }
  h1 { font-family: ${p.lang ? `${t.head.split(",")[0]}, ${reg}, sans-serif` : t.head}; font-weight: 700; line-height: ${p.lang ? 1.22 : 1.04}; letter-spacing: ${p.lang ? 0 : -2}px; margin-top: 16px; text-wrap: balance; }
  h1 em { font-style: normal; color: ${t.accent}; white-space: nowrap; }
  .sub { margin-top: 26px; font-size: ${p.lang ? 32 : 36}px; line-height: 1.3; font-weight: 500; opacity: .92; max-width: 900px; }
  .sub { margin-bottom: 30px; }
  .card { margin-top: auto; background: ${t.card}; color: ${t.cardInk}; border-radius: 36px; padding: 40px 44px; box-shadow: 0 24px 50px rgba(0,0,0,.18); }
  .pt { display: flex; gap: 22px; align-items: flex-start; font-size: ${p.lang ? 30 : 34}px; font-weight: 600; line-height: 1.25; }
  .pt + .pt { margin-top: 22px; }
  .pt i { flex: 0 0 46px; height: 46px; border-radius: 50%; background: ${t.tick}; color: #fff; display: grid; place-items: center; font-style: normal; font-size: 28px; font-weight: 800; margin-top: -2px; }
  .cta { margin-top: 34px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
  .btn { background: ${t.accent}; color: ${p.site === "yneet" ? "#14213D" : "#FBF6EE"}; font-weight: 800; font-size: 36px; padding: 24px 38px; border-radius: 22px; white-space: nowrap; }
  .url { font-family: ${t.head}; font-weight: 700; font-size: 40px; text-align: right; overflow-wrap: anywhere; }
</style></head><body><div class="wrap">
  <div class="top">${t.brand}<span class="aud">${esc(p.badge || `For ${p.audience}`)}</span></div>
  <div class="label">${esc(p.label)}</div>
  <h1 id="h">${rich(p.headline)}</h1>
  <div class="sub">${esc(p.sub)}</div>
  <div class="card">${p.points.map((x) => `<div class="pt"><i>✓</i><span>${esc(x)}</span></div>`).join("")}</div>
  <div class="cta"><span class="btn">${esc(p.cta)}</span><span class="url" id="u">${esc(p.url)}</span></div>
</div>
<script>
  // Largest headline that still leaves room for the rest; shrink a long URL to one line.
  window.layout = () => {
    const h = document.getElementById("h"), wrap = document.querySelector(".wrap");
    for (let s = ${p.lang ? 100 : 118}; s >= 40; s -= 4) { h.style.fontSize = s + "px"; if (wrap.scrollHeight <= wrap.clientHeight && h.scrollWidth <= h.clientWidth) break; }
    window.fits = wrap.scrollHeight <= wrap.clientHeight;
    const u = document.getElementById("u");
    for (let s = 40; s >= 24; s -= 2) { u.style.fontSize = s + "px"; if (u.scrollWidth <= u.clientWidth && u.offsetHeight < s * 1.6) break; }
  };
</script></body></html>`;
}
