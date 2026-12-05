import { platformName } from "../utils/brand";

// Key terms partners accept at sign-up (the full signed agreement can add to these).
export default function ConsoleAgreement() {
  const terms = [
    "You sell access to the NEET test platform under your own brand, domain, logo and price. The platform name is never shown to your students.",
    "You set the monthly price per student login (minimum ₹600). The platform keeps a fixed fee of ₹400 per active login per month; the rest is your share, after payment gateway charges (about 2.36%).",
    "Students pay on your portal. Your share is sent automatically to your bank account (automatic split) or paid every Monday for the week before (weekly payout). Or you can prepay logins (credits) and collect from students yourself.",
    "Each login is for one student, one active device at a time. Logins used on many devices may be locked after a warning.",
    "Refunds follow the refund policy shown on your portal. When a payment is refunded, your share and the platform fee for it are reversed.",
    "All tests, questions, solutions and software belong to the platform. You must not copy, download, publish or resell them outside your portal.",
    "Make no false promises to students (guaranteed ranks, marks or selection).",
    "Student data is used only to run the service and is never sold. You can export your own student list at any time.",
    "Either side can end the partnership with 30 days' notice. Paid logins keep working until they expire; the final payout is settled within 15 days.",
    "GST, TDS and other taxes are applied as the law requires. Each party handles its own income tax.",
  ];
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "28px 16px 60px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>{platformName()} — Partner agreement (key terms)</h1>
      <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 16 }}>By creating a partner account you accept these terms. A full written agreement may be signed separately.</p>
      <ol style={{ paddingLeft: 20, lineHeight: 1.7 }}>{terms.map((t) => <li key={t} style={{ marginBottom: 8 }}>{t}</li>)}</ol>
    </div>
  );
}
