// Alerts and reports for the owner (Akbar) about white-label partners.
//
// WhatsApp: POSTed to OWNER_WA_WEBHOOK_URL as { to, text } with the
// X-Internal-Key header (INTERNAL_SERVICE_KEY), so the WA-bot can send it from
// the business number. Email: always sent to ADMIN_ALERT_EMAIL as a backup.
// Either channel failing never breaks the request that triggered the alert.
const axios = require("axios");

const OWNER_WHATSAPP = () => process.env.OWNER_WHATSAPP || "919445775305";

async function whatsapp(text) {
  const url = process.env.OWNER_WA_WEBHOOK_URL;
  if (!url) return false;
  await axios.post(url, { to: OWNER_WHATSAPP(), text }, {
    headers: { "X-Internal-Key": process.env.INTERNAL_SERVICE_KEY || "" }, timeout: 15000,
  });
  return true;
}

async function email(subject, text) {
  if (!process.env.RESEND_API_KEY) return false;
  const { escHtml, ADMIN_ALERT_EMAIL } = require("./mailer");
  const { Resend } = require("resend");
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: process.env.RESEND_FROM_EMAIL || "YNeet <noreply@yneet.in>",
    to: ADMIN_ALERT_EMAIL(),
    subject,
    text,
    html: `<pre style="font-family:-apple-system,Segoe UI,sans-serif;font-size:14px;white-space:pre-wrap">${escHtml(text)}</pre>`,
  });
  if (error) throw new Error(error.message);
  return true;
}

async function ownerAlert(subject, text) {
  await Promise.all([
    whatsapp(`*${subject}*\n${text}`).catch((e) => console.warn("owner WhatsApp alert failed:", e.message)),
    email(subject, text).catch((e) => console.warn("owner email alert failed:", e.message)),
  ]);
}

module.exports = { ownerAlert };
