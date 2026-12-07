import { Link } from "react-router-dom";
import { brand } from "../utils/brand";
import { LegalLinks } from "../legal/LegalPages";

// About, refund policy and contact — all written by the partner.
export default function PortalSupportPage() {
  const b = brand();
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px 80px" }}>
      <Link to="/" style={{ fontSize: 13, color: "var(--text2)" }}>← Back</Link>
      <h1 style={{ fontSize: 22, fontWeight: 800, margin: "12px 0" }}>{b.name}</h1>
      {b.about && <div className="card mb-4" style={{ whiteSpace: "pre-wrap" }}>{b.about}</div>}
      <div className="card mb-4">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Contact</h2>
        {b.supportWhatsapp && <p>WhatsApp: <a href={`https://wa.me/91${b.supportWhatsapp}`} target="_blank" rel="noreferrer" style={{ color: "var(--blue-mid)" }}>+91 {b.supportWhatsapp}</a></p>}
        {b.supportEmail && <p>Email: <a href={`mailto:${b.supportEmail}`} style={{ color: "var(--blue-mid)" }}>{b.supportEmail}</a></p>}
        {!b.supportWhatsapp && !b.supportEmail && <p style={{ color: "var(--text2)" }}>Contact details coming soon.</p>}
      </div>
      <div className="card mb-4">
        <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 8 }}>Refund policy</h2>
        <p style={{ whiteSpace: "pre-wrap", color: "var(--text2)" }}>{b.refundPolicy || "Refunds are considered within 7 days of payment if no test has been attempted. Contact us with your payment details."}</p>
      </div>
      {b.footerText && <p style={{ fontSize: 12, color: "var(--text3)", textAlign: "center" }}>{b.footerText}</p>}
      <LegalLinks style={{ marginTop: 12 }} />
    </div>
  );
}
