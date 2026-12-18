// Student plan prices by class tier (rupees). Single source of truth for the
// pricing page (GET /subscription/plans) and checkout.
//
//   Class 6–8   → free tier: Daily Quiz, Shorts and daily puzzles, no payment
//   Class 9–10  → NEET Foundation
//   Class 11–12 → NEET Full
//   Dropper     → NEET Full (Dropper)
//
// 3 months ≈ 2.7 months' price, 6 months ≈ 5 months' price, 12 months ≈ 8 months'
// price. Any other length is monthly × months, capped so it's never more than the
// next bundle up. First month for a student who has never paid: INTRO_PRICE (₹99,
// 30 days of access) — see introFor (Dec 2026).
const TIERS = {
  junior:     { key: "junior",     label: "Free for Class 6–8", free: true },
  foundation: { key: "foundation", label: "NEET Foundation", monthly: 299, three: 799, six: 1499, year: 2399 },
  neet:       { key: "neet",       label: "NEET Full",       monthly: 399, three: 999, six: 1999, year: 3199 },
  dropper:    { key: "dropper",    label: "NEET Full · Dropper", monthly: 499, three: 1299, six: 2499, year: 3999 },
};

const CLASS_TIER = {
  "6th": "junior", "7th": "junior", "8th": "junior",
  "9th": "foundation", "10th": "foundation",
  "11th": "neet", "12th": "neet",
  Dropper: "dropper",
};

const MAX_MONTHS = 12;
const tierFor = (classLevel) => TIERS[CLASS_TIER[classLevel] || "neet"]; // unknown class → NEET Full
const isJuniorClass = (classLevel) => CLASS_TIER[classLevel] === "junior";

// Price in rupees for `months` months of a paid tier.
function priceRupees(tier, months) {
  if (tier.free) return 0;
  const n = Math.min(MAX_MONTHS, Math.max(1, months | 0));
  if (n >= 12) return tier.year;
  if (n >= 6) return Math.min(tier.six + (n - 6) * tier.monthly, tier.year);
  if (n >= 3) return Math.min(tier.three + (n - 3) * tier.monthly, tier.six);
  return Math.min(n * tier.monthly, tier.six);
}

// ₹99 first month: once per student, only for someone who has never paid for a
// plan (trial, referral and institute periods don't count as paying). 1 month only.
// INTRO_PRICE overrides the default; INTRO_PRICE=0 switches the offer off.
const INTRO_DAYS = 30;
const introPrice = () => parseInt(process.env.INTRO_PRICE ?? "99", 10);
const introEligible = (sub) => introPrice() > 0 && !sub?.razorpayPaymentId;
function introFor(classLevel, sub) {
  const tier = tierFor(classLevel);
  if (tier.free || !introEligible(sub)) return null;
  return { price: introPrice(), days: INTRO_DAYS, monthly: tier.monthly };
}

// Full 1..12 table for the pricing page, so the client never re-implements the rule.
function priceTable(tier) {
  if (tier.free) return [];
  return Array.from({ length: MAX_MONTHS }, (_, i) => {
    const months = i + 1;
    const price = priceRupees(tier, months);
    return { months, price, saving: Math.max(0, months * tier.monthly - price) };
  });
}

// NEET 2027 Sprint: one payment, full access until just after NEET 2027, for Class 12 and droppers
// (Class 11 sits NEET 2028, so it isn't offered there). SPRINT_PRICE / SPRINT_END override the defaults;
// it stops being sold 7 days before the end date.
const SPRINT_CLASSES = ["12th", "Dropper"];
const sprintPrice = () => parseInt(process.env.SPRINT_PRICE || "1499", 10);
const sprintEndsOn = () => process.env.SPRINT_END || "2027-05-31"; // India date, inclusive
// 23:59:59 India time on the end date
const sprintEndDate = () => new Date(Date.parse(`${sprintEndsOn()}T23:59:59.999+05:30`));
function sprintFor(classLevel, now = new Date()) {
  if (!SPRINT_CLASSES.includes(classLevel)) return null;
  const end = sprintEndDate();
  if (!(end > new Date(now.getTime() + 7 * 864e5))) return null;
  return { key: "SPRINT", label: "NEET 2027 Sprint", price: sprintPrice(), endDate: end };
}

module.exports = { introFor, INTRO_DAYS, TIERS, CLASS_TIER, MAX_MONTHS, tierFor, isJuniorClass, priceRupees, priceTable, sprintFor, sprintEndDate, SPRINT_CLASSES };
