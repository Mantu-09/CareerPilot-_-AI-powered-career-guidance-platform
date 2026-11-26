# Monthly Exam Important Dates Refresh Checklist

Run this workflow on the **1st working day of every month** (and whenever a major exam body issues a press release) to keep the 10 CareerPilot exam hubs (`/exams/*`) accurate against official notices.

**Core Policy:**
- Never copy dates from news blogs, coaching sites, or previous-year templates.
- Never extrapolate unannounced dates (even if the exam historically fell in a certain month). Leave unpublished dates as `"Not yet announced; check the official portal"`.
- Only update `lastUpdated` (`Last verified`) on a hub if you re-verified the **entire** hub page (pattern, eligibility, syllabus, cutoffs). Otherwise update only `importantDates.checkedDate` (`"Dates checked on YYYY-MM-DD"`).
- Never add `Event`, `JobPosting`, or `aggregateRating` schema to `/exams/*` pages. Keep `FAQPage` JSON-LD identical to visible FAQ text.

---

## Step 1: Run the Official Portal Change Detector

Run with Node 22+ system CA store enabled so institutional portals using incomplete intermediate TLS chains (e.g., `admissions.bits-pilani.ac.in`) verify properly against OS certificates:

```bash
node --use-system-ca scripts/check-exam-dates.mjs
```

### Portal-Specific Quirks
- **SPAs (`iimcat.ac.in`, `consortiumofnlus.ac.in/clat-2027/`):** Require headless Chromium (`playwright`) to render DOM text. If Playwright is not installed locally, install/run from a machine with Chromium or open the URLs manually in a browser.
- **UPSC (`www.upsc.gov.in/examination-calendar/`):** Akamai blocks default headless browsers; always fetch UPSC via standard HTTP client / `fetch` (handled automatically by the script).
- **BITS Pilani (`admissions.bits-pilani.ac.in/FD/FD.html`):** Run with `--use-system-ca` (never set `NODE_TLS_REJECT_UNAUTHORIZED=0`). Also verify `https://www.bits-pilani.ac.in/admissions/`.

---

## Step 2: Review Flagged Changes Manually

For every exam marked `CHANGED` or `FETCH ERROR`:

1. Open the official portal URL and any newly posted PDF notices or information bulletins.
2. Compare all 5 tracked events (`Registration Open`, `Registration Close`, `Admit Card`, `Exam Date`, `Result`) — plus multi-session splits (e.g., JEE Main Session 1 & Session 2; UPSC Prelims & Mains).
3. Watch for conflicting or revised notices:
   - Check `<del>` / strikethrough tags (e.g., GATE revised dates).
   - Check corrigenda / extension notices / media releases that supersede an earlier Information Bulletin (e.g., CAT 2026 admit card release shift from Bulletin V2 vs November Media Release; CLAT registration extension PDF).
   - If two active official documents disagree, mark status `conflicting`, cite both official URLs, and explain the discrepancy in `sourceNote`.

---

## Step 3: Update Records and Exam Hub Source

1. Update [docs/seo/EXAM-DATES.md](../../docs/seo/EXAM-DATES.md) (`exam | event | date as published | official URL | date fetched | status`).
2. Update `importantDates` for affected exam hubs in `frontend/src/content/exams/examHubData.ts`:
   - Update `checkedDate` (`YYYY-MM-DD`) on all re-checked hubs.
   - Update affected `events` rows, official notice URLs, `status` (`confirmed` | `not yet announced` | `conflicting`), and `sourceNote`.
   - If a cycle rolls over (e.g., JEE Main eligibility year, JEE Advanced birth-date cutoff, BITSAT session FAQ), review and update any eligibility notes or `faqs` mentioning dates/cycles so visible text and `FAQPage` JSON-LD stay aligned.

---

## Step 4: Verify Build, Tests, and Live Parity Before Merging

```bash
cd frontend
npx tsc --noEmit
npx vitest run src/__tests__/ExamHubPage.test.tsx
npm run build
node scripts/verify-routes.mjs
diff -u public/sitemap.xml build/sitemap.xml
cd ..
node frontend/scripts/verify-seo-suite.cjs
```

Once changes are reviewed and verified, refresh the detector baseline snapshot so future runs track only subsequent official updates:

```bash
node --use-system-ca scripts/check-exam-dates.mjs --update-baseline
```

---

## Official Exam Portals Reference

| Exam | Primary Official Portal(s) |
|---|---|
| JEE Main | `https://jeemain.nta.nic.in/`, `https://jeemain.nta.nic.in/public-notices/` |
| NEET UG | `https://neet.nta.nic.in/`, `https://neet.nta.nic.in/public-notices/` |
| GATE | `https://gate2027.iitm.ac.in/important_dates`, `https://gate.iitr.ac.in/` |
| CAT | `https://iimcat.ac.in/` |
| UPSC CSE | `https://www.upsc.gov.in/examination-calendar/`, `https://www.upsc.gov.in/active-examinations/` |
| JEE Advanced | `https://jeeadv.ac.in/`, `https://jeeadv.ac.in/eligibility.html` |
| CUET UG | `https://cuet.nta.nic.in/` |
| CLAT | `https://consortiumofnlus.ac.in/clat-2027/` |
| BITSAT | `https://www.bits-pilani.ac.in/admissions/`, `https://admissions.bits-pilani.ac.in/FD/FD.html` |
| WBJEE | `https://wbjeeb.nic.in/wbjee/`, `https://wbjeeb.nic.in/` |
