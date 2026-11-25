# CareerPilot Guide Fact-Check & Timestamp Audit (`2026-11-25`)

**Document:** `docs/seo/GUIDE-FACTCHECK.md`  
**Audit Date:** `2026-11-25`  
**Scope:** Timestamp honesty across all CareerPilot routes + claim-by-claim statutory verification of the 8 fact-checked guides in `frontend/src/content/guides/articles/`.

---

## 1. Site-Wide Visible Stamp & `dateModified` Basis Matrix

| Page Group | Routes | Visible Label & Date | Schema `dateModified` | Basis / Source Document |
| :--- | :--- | :--- | :--- | :--- |
| **10 Exam Hubs** | `/exams/jee-main`, `neet-ug`, `gate`, `cat`, `upsc-cse`, `jee-advanced`, `cuet-ug`, `clat`, `bitsat`, `wbjee` | `Last verified: 2026-11-25` | `2026-11-25` (`seoConfig.ts` & `postbuild.js` synced) | 50-claim live verification audit in `docs/seo/HUB-FACTCHECK.md` |
| **6 Career Hubs** | `/careers/software-engineer`, `data-scientist`, `doctor`, `civil-services`, `chartered-accountant`, `commercial-lawyer` | `Last verified: 2026-11-25` | `2026-11-25` (`seoConfig.ts` & `postbuild.js` synced) | 30-claim live verification audit in `docs/seo/HUB-FACTCHECK.md` |
| **8 Fact-Checked Guides** | `choose-stream-after-class-10`, `pcm-vs-pcb-vs-pcmb`, `commerce-careers-after-12th`, `how-to-choose-college-india`, `understanding-nirf-rankings`, `college-placement-statistics-reality`, `josaa-round-wise-cutoff-trends`, `neet-ug-counselling-state-vs-all-india-quota` | `Last verified: 2026-11-25` (via `verifiedOn`) | `2026-11-25` (`fm.verifiedOn`) | Claim-by-claim statutory verification recorded in Section 2 below |
| **4 Editorial Strategy Guides** | `campus-placement-preparation-plan`, `fresher-resume-guide-india`, `getting-first-internship`, `linkedin-profile-guide-students` | `Last updated: 2026-11-25` (NO `Last verified` stamp; `verifiedOn` omitted) | `2026-11-25` (`fm.dateModified`) | Real git edit date (`2026-11-25`); coaching/mentorship advice with unverified stats removed/softened |
| **3 Governance Charters** | `/methodology`, `/editorial-policy`, `/corrections` | `Last updated: 2026-11-25` (NO `Last verified` stamp) | N/A (`BreadcrumbList` only) | Real git edit date (`2026-11-25`); self-authored policy documents |
| **Study Resources & Papers** | `/career-roadmaps`, `/tools/rank-predictor`, `/tools/stream-selector`, `/papers/jee-main-2024`, `jee-advanced-2024`, `gate-cs-2025`, `upsc-prelims-2025`, `neet-ug-2025` | `Last updated: <page.updated>` (`2026-11-24` or `2026-11-25`) | Synced to `<page.updated>` where `Article` schema applies | Real git/content edit dates in `frontend/src/content/studyResources.json` |

---

## 2. Claim-by-Claim Official Source Check (8 Fact-Checked Guides)

| Guide Slug | Factual Claim Checked | Official Source URL | Date Checked | Match / Action Taken |
| :--- | :--- | :--- | :--- | :--- |
| `choose-stream-after-class-10` | JEE Main & BITSAT require PCM; NEET UG requires PCB; CLAT, CUET-UG, UPSC CSE open to any stream | `https://jeemain.nta.nic.in/`, `https://neet.nta.nic.in/`, `https://consortiumofnlus.ac.in/`, `https://cuet.nta.nic.in/`, `https://www.upsc.gov.in/` | 2026-11-25 | **MATCH** (verified alongside `HUB-FACTCHECK.md`) |
| `choose-stream-after-class-10` | DU B.A./B.Sc. Economics (Hons) mandates Mathematics in Class 12 / CUET | `https://admission.uod.ac.in/` | 2026-11-25 | **MATCH** (DU CSAS Bulletin requires Maths/Applied Maths for Economics Hons) |
| `choose-stream-after-class-10` | NID & NIFT B.Des are open to any 10+2 stream | `https://admissions.nid.edu/`, `https://www.nift.ac.in/` | 2026-11-25 | **MATCH** (any 10+2 stream eligible for B.Des; only B.FTech requires Maths) |
| `choose-stream-after-class-10` | Professional accounting bodies: CA (`ICAI`), CS (`ICSI`), Cost Accounting | `https://www.icai.org/`, `https://www.icsi.edu/home/`, `https://icmai.in/Home/Index` | 2026-11-25 | **MISMATCH FIXED:** Replaced legacy `"Cost and Works Accountant (CWA)"` with statutory title `"Cost and Management Accountant (CMA)"` and removed `"4-6 hours daily"` keyFact |
| `pcm-vs-pcb-vs-pcmb` | NATA / B.Arch requires Physics + Mathematics (PCB ineligible without Maths); B.Pharm accepts Physics + Chemistry + Maths OR Biology | `https://www.coa.gov.in/`, `https://www.nata.in/`, PCI B.Pharm eligibility | 2026-11-25 | **MATCH** (COA mandates Physics+Maths for B.Arch/NATA; PCI permits PCM or PCB for B.Pharm) |
| `pcm-vs-pcb-vs-pcmb` | NEET competition scale (~20+ lakh candidates for ~1,15,800+ MBBS seats) | `https://www.nmc.org.in/`, `https://neet.nta.nic.in/` (`HUB-FACTCHECK.md`) | 2026-11-25 | **SOFTENED / ALIGNED:** Updated body `"1,15,000 MBBS seats"` to `1,15,800+ MBBS seats`; clarified `"85%+"` PCMB advice as mentorship rule of thumb, not formal board cutoff |
| `commerce-careers-after-12th` | ICAI CA New Scheme (effective 1 July 2023) mandates 2-year practical articleship after both Intermediate groups + IT/orientation | `https://www.icai.org/` | 2026-11-25 | **MATCH** |
| `commerce-careers-after-12th` | ICSI Company Secretary progression levels | `https://www.icsi.edu/home/` | 2026-11-25 | **MISMATCH FIXED:** Replaced outdated `"Foundation, Executive, and Professional"` with `"CSEET (Company Secretary Executive Entrance Test), Executive Programme, and Professional Programme"` |
| `commerce-careers-after-12th` | ICMAI CMA (Foundation, Intermediate, Final), IIM Indore & Rohtak 5-year IPM, SEBI NISM, CFA 3 levels, DU B.Com (Hons) / Economics via CUET | `https://icmai.in/Home/Index`, `https://iimidr.ac.in/`, `https://www.sebi.gov.in/`, `https://admission.uod.ac.in/` | 2026-11-25 | **MATCH** |
| `how-to-choose-college-india` | University recognition checked on UGC portal alongside NAAC grade and statutory AICTE/BCI/NMC approvals | `https://www.ugc.gov.in/` | 2026-11-25 | **MISMATCH FIXED:** Updated legacy `ugc.ac.in` host references to live canonical `ugc.gov.in`; softened unverified `"ratio above 30:1"` cutoff and labeled ROI `₹12–15L` example as illustrative |
| `how-to-choose-college-india` | Median vs mean package reporting distinction & check against full graduating batch denominator | `https://www.nirfindia.org/` | 2026-11-25 | **MATCH** |
| `understanding-nirf-rankings` | NIRF 5 broad parameters and Overall/Engineering weights | `https://www.nirfindia.org/` | 2026-11-25 | **MISMATCH FIXED:** Fixed 5th parameter acronym from `"Peer Perception (PP)"` to `"Perception (PR)"` (10%) and noted weights vary in Colleges category |
| `understanding-nirf-rankings` | NIRF publishes institutional DCS / underlying metrics publicly across category rankings (`Overall`, `Engineering`, `Management`, `Medical`, `Law`, `Pharmacy`, etc.) | `https://www.nirfindia.org/` | 2026-11-25 | **MATCH** |
| `college-placement-statistics-reality` | No single central placement statutory auditor; NIRF institutional data sheets are published from institution-submitted records on `nirfindia.org` | `https://www.nirfindia.org/` | 2026-11-25 | **MATCH / SOFTENED:** Removed speculative rupee figures (`₹40–50 LPA`, `₹5 LPA`) from explanation while keeping mathematical median vs mean explanation |
| `josaa-round-wise-cutoff-trends` | JoSAA & CSAB participating institutes and regular round counts (`23 IITs`, `31 NITs + IIEST Shibpur`, `26 IIITs`, `Other-GFTIs`, `5 main rounds` in recent cycles) | `https://josaa.nic.in/`, `https://csab.nic.in/` | 2026-11-25 | **MISMATCH FIXED:** Replaced `"six mandatory online counselling rounds"` with `"5 main rounds in recent cycles (historically 5–6 rounds)"`; added IIEST Shibpur alongside `31 NITs`; clarified IIT seats finalize in terminal regular JoSAA round and do not enter CSAB |
| `josaa-round-wise-cutoff-trends` | JoSAA Freeze / Float / Slide rules & sequential preference processing; HS 50% / OS 50% quota split at NITs | `https://josaa.nic.in/` | 2026-11-25 | **MATCH / CLEANED:** Removed unverified numerical OR-CR `%` rank jump table (`~1,100 / +54.5%`), removed `"over 2.5 lakh"` and `"95% of cases"` claims |
| `neet-ug-counselling-state-vs-all-india-quota` | MCC administers 15% AIQ in state GMCs + 100% AIIMS, JIPMER, Deemed & participating Central Universities (`DU`, `BHU`, `AMU`, `JMI`) | `https://mcc.nic.in/ug-medical-counselling/`, `https://www.nmc.org.in/` | 2026-11-25 | **MISMATCH FIXED:** Fixed Central University list to clarify **BHU, AMU, Delhi University (MBBS/BDS)** and **Jamia Millia Islamia (BDS)** (JMI offers BDS, not MBBS) |
| `neet-ug-counselling-state-vs-all-india-quota` | MCC Round 1 Free Exit; Round 2 Exit with Forfeiture (`₹10,000` UR / `₹5,000` reserved AIQ & CU; `₹2,00,000` Deemed); Round 3 locked after joining; Stray Vacancy debarment/forfeiture | `https://mcc.nic.in/ug-medical-counselling/` | 2026-11-25 | **CLEANED / SOFTENED:** Removed unverified year-sensitive NEET raw score conversions (`Score ~665`, `650–658`), unverified state bond rupee tables (`Assam 5yr / ₹30L`), deemed annual rupee estimates (`₹18–25L`), and fixed `MCI / NMC` -> `NMC` |

---

## 3. Non-Verified Editorial Pages (`Last updated`, NO `"Last verified"` Stamp)

- **`campus-placement-preparation-plan`**: Operational preparation timeline (Months 1–6 interview/aptitude prep). Not governed by external regulatory circulars -> uses `Last updated: 2026-11-25` (git edit date).
- **`fresher-resume-guide-india`**: Formatting & resume coaching advice. Unverified recruiter/ATS stats (`"fewer than 30 seconds"`, `"500 applications for 20 positions"`) removed -> uses `Last updated: 2026-11-25` (git edit date).
- **`getting-first-internship`**: Outreach & project preparation guidance -> uses `Last updated: 2026-11-25` (git edit date).
- **`linkedin-profile-guide-students`**: Profile writing & networking tips. Unverified LinkedIn UI limits (`"~2,000 char cap"`, `"Up to 50"`) removed -> uses `Last updated: 2026-11-25` (git edit date).
- **`/methodology`, `/editorial-policy`, `/corrections`**: Self-authored CareerPilot transparency charters -> use `Last updated: 2026-11-25`.
- **Study Resources & Papers (`/career-roadmaps`, `/tools/*`, `/papers/*`)**: Display exact `Last updated: <YYYY-MM-DD>` from `studyResources.json`, matched in schema `dateModified`.
