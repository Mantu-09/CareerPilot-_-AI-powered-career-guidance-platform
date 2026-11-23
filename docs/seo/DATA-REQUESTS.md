# CareerPilot SEO Data Requests & Inputs (Batch 1 — Phase 0 Checkpoint 1)

This tracker documents all external data, configuration facts, and assets needed from Mantu to unblock specific SEO sprint fixes without blocking independent execution.

---

## 1. Google Search Console & Analytics Exports

| Item | What is Needed | Unblocks | Desired Format | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GSC-01** | Full GSC Pages Report export (all 37 not-indexed URLs classified by reason) | Phase 1 precise URL verification & 100% GSC mapping | CSV or ZIP export from GSC (`Pages` > `Export`) | **P0** | Awaiting export (reconstructed in Phase 0 audit) |
| **GSC-02** | Full GSC Performance export (queries, pages, devices, countries for last 3 months) | Phase 5 non-branded target keyword mapping & baseline KPI | CSV or ZIP export from GSC (`Performance` > `Export`) | **P1** | Awaiting export (snapshot figures used for baseline) |
| **GSC-03** | Full GSC Links export (External & Internal links tables) | Phase 6 internal link rebalancing & external backlink analysis | CSV or ZIP export from GSC (`Links` > `Export`) | **P1** | Awaiting export (codebase graph used for baseline) |

---

## 2. Brand & Entity Assets (Trust & SERP Knowledge Graph)

| Item | What is Needed | Unblocks | Desired Format | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BRD-01** | Official high-resolution logo (square 512×512 PNG, transparent or white background) | Phase 3 Organization JSON-LD `logo`, Google mobile SERP icon | 512×512 PNG file placed at `frontend/public/logo512.png` | **P0** | File exists locally (1.6MB); need optimized WebP/PNG square asset |
| **BRD-02** | Complete list of active social profile URLs (LinkedIn company page, X/Twitter, Instagram, YouTube, GitHub org) | Phase 3 Organization JSON-LD `sameAs` array | Text list of URLs | **P0** | Partially available (founder LinkedIn + Instagram); company profiles needed |
| **BRD-03** | Founder bio, official photo, education (LPU degree/year), and verified role title | Phase 7 About page (`/about`) & Person structured data | Text summary + photo URL/file | **P1** | Draft in `AboutPage.tsx`; need founder confirmation |
| **BRD-04** | Official contact email address (e.g., `hello@careerpilot.software` or `support@careerpilot.software`) with active inbox | Phase 3 Organization `contactPoint` & Phase 7 Contact page | Email address string | **P1** | Currently `mantukumar0003571@gmail.com` in code; custom domain email preferred |
| **BRD-05** | Legal entity name & registration details (e.g., Sole Proprietorship, LLP, Pvt Ltd, DPIIT/Startup India number if registered) | Phase 3 Organization `legalName` & Phase 7 Terms/Privacy | Text details or "None/Unregistered" | **P2** | Currently defaults to generic text |

---

## 3. Platform Metrics & Real Baseline Numbers

| Item | What is Needed | Unblocks | Desired Format | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **MET-01** | Real platform registered student count (as of Nov 2026) | Phase 7 About & Home page social proof (no invented numbers) | Integer (e.g., 156 verified in DB `users`) | **P1** | Database query shows `156 users` in DB |
| **MET-02** | Real AI guidance chats / questions answered | Phase 7 platform stats (replacing placeholder counts) | Integer count or query from DB `ai_chat_sessions` | **P1** | DB holds session tables; count query can be run |
| **MET-03** | Verified question papers count available for download | Phase 5 exam hubs & `/papers` hub | Integer count from DB (currently 11 papers) | **P1** | Verified in DB: 11 papers |

---

## 4. College Data & Phase 14B Promotion Readiness

| Item | What is Needed | Unblocks | Desired Format | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **COL-01** | Decision on `sitemap-colleges.xml` submission: Confirm de-listing in robots.txt / GSC until Phase 14B data promotion is executed | Phase 2 Sitemap hygiene & crawling budget protection | Written confirmation ("APPROVED" or decision) | **P0** | Audited: 380 thin 44-word stubs discovered by Google with 0 fees/courses/cutoffs |
| **COL-02** | Phase 14B data promotion timeline & target tranche size (e.g. 25-50 top NIRF colleges first) | Phase 5 college page quality gating | Strategy note | **P1** | Awaiting Phase 14B schedule (out of scope for this sprint) |
| **COL-03** | 5–10 sample JoSAA 2024 cutoff closing ranks hand-checked from official CSAB/JoSAA portal | Phase 5 cutoff verification benchmark | CSV table (Institute, Program, Quota, Category, Round, Closing Rank) | **P1** | Awaiting data |

---

## 5. DNS & Infrastructure Facts

| Item | What is Needed | Unblocks | Desired Format | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **INF-01** | `www.careerpilot.software` DNS CNAME / A record in domain registrar (GoDaddy/Namecheap/Cloudflare) | Phase 1 redirect hygiene (www -> apex canonical) | DNS record configuration (`CNAME` pointing to `cname.vercel-dns.com`) | **P1** | Audited: Currently NXDOMAIN (`Could not resolve host: www.careerpilot.software`) |
| **INF-02** | Render free tier instance hours budget and sleep schedule confirmation | Background verification safety | Confirmation that local testing is used exclusively | **P0** | Hard rule followed: 100% local testing, zero live load on Render |

---

## 6. Examination Question Papers & Verified Solution PDFs

| Item | What is Needed | Unblocks | Desired Format | Priority | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PAP-01** | Real authentic question paper PDFs for the 10 active papers (CBSE Class 10 Math/Science, CBSE Class 12 Physics/Chemistry/English, JEE Main 2024 Jan/Apr shifts, NEET UG 2024, SSC CGL 2024 Tier-1, AKTU B.Tech CSE Sem 3) | Full authenticity of question paper viewing and downloading on `/papers` and category routes | PDF files uploaded to Supabase Storage / CDN URLs replacing `fileUrl` (`orimi.com/pdf-test.pdf`) | **P1** | Database currently holds placeholder `orimi.com/pdf-test.pdf` for all 10 active rows. Frontend UI now disables 'View' (relabelled 'PDF Pending') and 'Download' (relabelled 'Unavailable') and displays an honest in-flight digitization notice in modal previews. |
| **PAP-02** | Verified official answer keys and step-by-step solution PDFs for each of the 10 papers | Restoring "Solutions (EN)" button, solution preview, and "With Solutions" search filter on `/papers` | PDF files uploaded to Supabase Storage / CDN URLs replacing `solutionUrl` (`orimi.com/pdf-test.pdf`) | **P1** | Placeholder detector currently suppresses solution buttons and badges in UI until real solution PDFs are configured in `solutionUrl`. |

---
*Created during Phase 0 Audit (13 Nov 2026). Updated Nov 2026.*
