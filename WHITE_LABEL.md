# White-label partner portals

Partners (NEET YouTubers, Instagram pages, coaching teachers) sell YNeet tests under their own brand.
Students pay the partner's price; YNeet keeps `PARTNER_PLATFORM_FEE` (₹199, was ₹400 until Dec 2026) per login per month.

## How it fits together

| Host | What it serves |
| --- | --- |
| `<slug>.PORTAL_BASE_DOMAIN` or a partner's own verified domain | The partner's student portal: same tests and study pages, partner's name, logo and colour, phone + password login, partner's prices |
| `PORTAL_CONSOLE_HOST` (default `partners.PORTAL_BASE_DOMAIN`) | Partner console: sign-up, students, results, earnings, payouts, branding, share kit |
| `app.yneet.in` → Admin → Partners | Approve partners, set fee / payout mode / Route account, run and settle payouts, refunds, sharing flags |

Every portal host points at the **backend**. `utils/portalServer.js` returns the web app's `index.html`
(fetched from `PORTAL_APP_ORIGIN`) with the brand embedded and the Google tag removed, and re-serves
`/assets/*` from the partner's domain, so the browser only talks to the partner's domain.
API replies to portal students pass through `middleware/portalBrandFilter.js`, which swaps "YNeet" for the brand.

Portal students are ordinary YNeet users with `User.partnerId` set. They have no Raise Academy account,
get no YNeet emails or push notifications, and their token is signed with the shared `JWT_SECRET`.

## Money

- **split** (recommended): Razorpay Route order transfers send the partner share to their linked account (held `PARTNER_HOLD_DAYS`). Until the admin adds the `acc_...` id, payments fall back to weekly.
- **weekly**: the share is owed in `partner_ledger`; every Monday 06:00 IST it is bundled into a pending `partner_payouts` row; mark it paid with the UTR in Admin → Partners.
- **credits**: the partner prepays login-months at the platform fee and activates students from the console; portal checkout is off.

Gateway charges (`PARTNER_GATEWAY_FEE_PCT`) come out of the partner share. Refunds reverse the Route transfer or are deducted from the next weekly payout.

## Go-live checklist

1. Buy a neutral domain (no "yneet" in it), e.g. `neetportal.in`.
2. DNS: `*.neetportal.in` and `portals.neetportal.in` → CNAME to the backend's Railway domain. Add the wildcard and `partners.neetportal.in` as custom domains on the backend service.
3. Backend env (see `backend/.env.example`): `PORTAL_BASE_DOMAIN`, `PORTAL_APP_ORIGIN`, `PORTAL_PLATFORM_NAME`, `PORTAL_FROM_EMAIL` (domain verified in Resend), `RAZORPAY_WEBHOOK_SECRET`, `OWNER_WA_WEBHOOK_URL`.
4. `npx prisma db push` (adds the partner tables and four nullable `users` columns).
5. Razorpay: enable **Route**; add the webhook `https://<backend>/api/v1/portal/razorpay-webhook` with `payment.captured`, `transfer.processed`, `transfer.failed`, `transfer.reversed`.
6. WA-bot: accept `POST { to, text }` with `X-Internal-Key` at `OWNER_WA_WEBHOOK_URL` for owner alerts and reports (email to `ADMIN_ALERT_EMAIL` works without it). Make sure WA-bot's own student nudges skip users with `partnerId`.
7. When a partner verifies their own domain, add it as a custom domain on the backend service (you get a WhatsApp/email alert).

## Known limits

- The app's JavaScript bundle still contains YNeet text for pages portals never show; only someone reading the source would see it.
- Razorpay shows your registered business name on bank statements and in some receipts.
- Portal students' accounts are on YNeet's leaderboard and All-India mock alongside YNeet students.
