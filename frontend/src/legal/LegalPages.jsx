import { useEffect } from "react";
import { Link } from "react-router-dom";
import { isPortal, brand, legal } from "../utils/brand";

// Terms, Privacy, Refund & cancellation, Shipping & delivery and Contact pages
// for the white-label platform: on the partner host (for partners) and on
// every partner's student portal (for students). Operator details come from
// the backend (PORTAL_LEGAL_NAME, PORTAL_LEGAL_ADDRESS, PORTAL_SUPPORT_EMAIL,
// PORTAL_SUPPORT_PHONE, PORTAL_JURISDICTION_CITY).

const PAGES = [
  ["/terms", "Terms & Conditions"],
  ["/privacy", "Privacy Policy"],
  ["/refund-policy", "Refund & Cancellation"],
  ["/shipping-policy", "Shipping & Delivery"],
  ["/contact", "Contact Us"],
];

export function LegalLinks({ style }) {
  return (
    <nav aria-label="Policies" style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", justifyContent: "center", fontSize: 12, ...style }}>
      {PAGES.map(([to, label]) => <Link key={to} to={to} style={{ color: "var(--text3)" }}>{label}</Link>)}
    </nav>
  );
}

const fmtDate = (d) => { try { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }); } catch { return d; } };

function Contact({ L, b }) {
  return (
    <ul style={{ paddingLeft: 18, lineHeight: 1.8 }}>
      {b?.supportWhatsapp && <li>{b.name} WhatsApp: <a href={`https://wa.me/91${b.supportWhatsapp}`} target="_blank" rel="noreferrer">+91 {b.supportWhatsapp}</a></li>}
      {b?.supportEmail && <li>{b.name} email: <a href={`mailto:${b.supportEmail}`}>{b.supportEmail}</a></li>}
      {L.email && <li>{b ? "Platform and payment support" : "Email"}: <a href={`mailto:${L.email}`}>{L.email}</a></li>}
      {L.phone && <li>Phone / WhatsApp: <a href={`tel:${L.phone.replace(/\s/g, "")}`}>{L.phone}</a></li>}
      {L.address && <li>Address: {L.address}</li>}
      <li>Operated by: {L.name}</li>
    </ul>
  );
}

function content(kind, L, b) {
  const seller = b ? b.name : L.platform;          // whose service the customer buys
  const who = b ? "students" : "partners";
  const opBy = L.name !== L.platform ? `${L.platform} (operated by ${L.name})` : L.platform;
  const court = L.city ? `the courts at ${L.city}, India` : "the competent courts in India";

  if (kind === "terms") return (
    <>
      <p>These terms apply when you use {b ? `the ${b.name} NEET test series portal` : `${L.platform}`}. {b ? `This portal is provided by ${b.name} on the ${opBy} platform, which also processes the payments.` : `${L.platform} lets NEET educators, YouTubers, Instagram pages and coaching centres run a NEET test series under their own brand.`} By creating an account or paying, you accept these terms.</p>
      <h2>1. The service</h2>
      {b
        ? <p>A paid plan gives one student online access to NEET mock tests, chapter and subject tests, previous year questions, practice, analysis and related study tools for the period paid for. Each month of access is 30 days.</p>
        : <p>Partners get a branded online portal with NEET tests, analysis and a dashboard to manage students, prices and earnings. Partners set the monthly price for their students. The platform keeps a fixed platform fee per active student login per month, as shown in the partner dashboard and the <Link to="/agreement">partner agreement</Link>; the rest, less payment-gateway charges, is the partner's share.</p>}
      <h2>2. Accounts</h2>
      <p>Give correct details and keep your password private. {b ? "A login is for one student and works on one device at a time. Logins found to be shared may be switched off." : "You are responsible for everything done through your partner account and for the claims you make to your students."}</p>
      <h2>3. Payments</h2>
      <p>Prices are in Indian Rupees and shown before you pay. Payments are processed securely by Razorpay; we do not store card or bank details. {b ? "Plans do not renew automatically; you choose when to pay for more time." : "Prepaid login credits are used when you activate a student."}</p>
      <h2>4. Acceptable use</h2>
      <p>Do not copy, download, record, share or resell tests, questions, solutions or any content outside the portal, or try to break or overload the service. {b ? "" : "Do not promise students guaranteed ranks, marks or admission."}</p>
      <h2>5. Content and results</h2>
      <p>All tests, questions, solutions and software belong to the platform and its licensors. Practice scores and predicted ranks are for guidance only and do not guarantee results in the NEET exam.</p>
      <h2>6. Availability and liability</h2>
      <p>We work to keep the service available but cannot promise it will never be interrupted. To the extent the law allows, our liability for any claim is limited to the amount you paid for the service in the 3 months before the claim.</p>
      <h2>7. Ending access</h2>
      <p>We may suspend accounts that break these terms. {b ? "You may stop using the service at any time; refunds follow our Refund & Cancellation policy." : "Either side may end the partnership with 30 days' notice; paid student logins keep working until they expire."}</p>
      <h2>8. Law</h2>
      <p>These terms are governed by the laws of India, and disputes are subject to {court}.</p>
      <h2>9. Contact</h2>
      <Contact L={L} b={b} />
    </>
  );

  if (kind === "privacy") return (
    <>
      <p>This policy explains what {b ? `${b.name} and the ${L.platform} platform` : L.platform} collect when you use this {b ? "portal" : "site"}, and how it is used.</p>
      <h2>What we collect</h2>
      <ul>
        <li>{b ? "Your name, mobile number, class and NEET year." : "Your name, email, WhatsApp number, channel details, PAN and bank/UPI details for payouts."}</li>
        <li>{b ? "Your test attempts, answers, scores and study activity." : "Your branding, prices and the students and payments on your portal."}</li>
        <li>Payment records (amount, date, status). Card, UPI and bank details are handled by Razorpay, not stored by us.</li>
        <li>Technical data such as device, browser and IP address, used for security and to stop shared logins.</li>
      </ul>
      <h2>How we use it</h2>
      <ul>
        <li>To run your account, show results and analysis, and process payments{b ? "" : " and payouts"}.</li>
        <li>To send service messages such as login details, results and renewal reminders.</li>
        <li>To keep the service secure and prevent misuse.</li>
      </ul>
      <h2>Who can see it</h2>
      <p>{b ? `${b.name} can see your name, mobile number, test results and payment status, to support your preparation.` : "Your students' details are visible to you in your dashboard, only for running your test series."} We share data only with service providers who help us run the service (hosting, payments, messaging), and when required by law. We never sell personal data.</p>
      <h2>Storage and security</h2>
      <p>Data is stored on secure servers and kept while your account is active and as required by law (for example, payment records). Passwords are stored encrypted.</p>
      <h2>Your choices</h2>
      <p>You can ask to see, correct or delete your data by contacting us. Deleting an account removes its test history.</p>
      <h2>Contact</h2>
      <Contact L={L} b={b} />
    </>
  );

  if (kind === "refund-policy") return (
    <>
      <p>This policy covers payments made {b ? `on the ${b.name} portal` : `on ${L.platform}`}.</p>
      {b ? (
        <>
          <h2>Refunds</h2>
          {b.refundPolicy
            ? <p style={{ whiteSpace: "pre-wrap" }}>{b.refundPolicy}</p>
            : <p>You can get a full refund if you ask within 7 days of payment and have not attempted any test in that period. Once a test has been attempted, the plan is not refundable.</p>}
          <h2>Cancellation</h2>
          <p>Plans do not renew automatically, so there is nothing to cancel: your access simply ends on the last day of the period you paid for.</p>
        </>
      ) : (
        <>
          <h2>Student payments</h2>
          <p>Refunds of student payments follow the refund policy shown on each partner's portal. When a student payment is refunded, the partner's share and the platform fee for it are reversed.</p>
          <h2>Prepaid login credits</h2>
          <p>Unused prepaid login credits can be refunded if you ask within 7 days of purchase. Credits already used to activate students are not refundable.</p>
          <h2>Partnership</h2>
          <p>Joining as a partner is free. You can end the partnership with 30 days' notice; there is no cancellation fee.</p>
        </>
      )}
      <h2>How refunds are paid</h2>
      <p>Approved refunds are made to the original payment method within 5–7 working days. Your bank may take a little longer to show it.</p>
      <h2>Ask for a refund</h2>
      <Contact L={L} b={b} />
    </>
  );

  if (kind === "shipping-policy") return (
    <>
      <p>{seller} provides an online service only. Nothing is shipped.</p>
      <h2>Delivery</h2>
      <p>{b ? "Access to your plan starts immediately after a successful payment, on this portal, with the mobile number and password you registered with." : "Partner portals are live as soon as your account is approved, usually within 24 hours. Prepaid login credits appear in your dashboard immediately after payment."}</p>
      <h2>If access does not start</h2>
      <p>If money was taken but access has not started within 30 minutes, contact us with the payment details and we will switch it on or refund the payment.</p>
      <Contact L={L} b={b} />
    </>
  );

  return (
    <>
      <p>We're happy to help {who} with accounts, payments, refunds and technical problems.</p>
      <Contact L={L} b={b} />
      <p style={{ color: "var(--text2)" }}>We usually reply within one working day (Monday to Saturday, 10 am – 6 pm IST).</p>
    </>
  );
}

export default function LegalPage({ kind }) {
  const L = legal();
  const b = isPortal() ? brand() : null;
  const title = PAGES.find(([to]) => to === `/${kind}`)?.[1] || "Contact Us";
  useEffect(() => { document.title = `${title} — ${b ? b.name : L.platform}`; window.scrollTo(0, 0); }, [kind]);
  return (
    <div style={{ background: "#fff", minHeight: "100vh" }}>
      <div style={{ maxWidth: 760, margin: "0 auto", padding: "24px 18px 60px", lineHeight: 1.65 }} className="legal-page">
        <Link to="/" style={{ fontSize: 14, color: "var(--text2)" }}>← {b ? b.name : L.platform}</Link>
        <h1 style={{ fontSize: 26, fontWeight: 800, margin: "14px 0 4px" }}>{title}</h1>
        {kind !== "contact" && <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 16 }}>Last updated: {fmtDate(L.updated)}</p>}
        {content(kind, L, b)}
        <hr style={{ margin: "32px 0 16px", border: "none", borderTop: "1px solid var(--gray3)" }} />
        <LegalLinks />
      </div>
    </div>
  );
}
