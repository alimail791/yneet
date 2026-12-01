# Weekly promo posters

`.github/workflows/weekly-posters.yml` runs on Tuesday and Thursday evenings and makes three 1080×1350 posters a week:

- **Wednesday 7 PM IST** — that week's YNeet or ClassCoach feature again, in Tamil or Hindi (4-week cycle: Tamil YNeet, Hindi YNeet, Tamil ClassCoach, Hindi ClassCoach; text in `translations.mjs`)
- **Friday 7 PM IST** — the next YNeet feature (students, parents, schools, coaching centres)
- **Sunday 7 PM IST** — the next ClassCoach feature (teachers, tutors, coaching centres, schools, parents, students)

Both are sent to www.yneet.in's backend (`PUT /api/social-posters/upload`), which posts them at 7 PM to YNeet's Instagram and Facebook Page (`backend/utils/socialPosters.js` in the raiseacademy repo).

The poster lists are in `posters.mjs` (15 per site, rotating in order, so nothing repeats for ~4 months). Edit or add freely — every claim must match the live site.

- Preview all posters: `npm install && node weekly.mjs --all` (needs Chrome). Files land in `out/` with the caption next to each.
- Run by hand: GitHub → Actions → Weekly promo posters → Run workflow.
- Check status: `curl -H "x-upload-key: $BOOKS_UPLOAD_KEY" https://raiseacademy-production.up.railway.app/api/social-posters/status`
