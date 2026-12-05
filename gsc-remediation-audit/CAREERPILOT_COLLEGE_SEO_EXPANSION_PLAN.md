# CareerPilot — Long-Term Verified College Profile SEO Expansion Plan

> **Strict Guardrail During AdSense Review**: Do **NOT** flip `CF_INDEX_COLLEGES=true`, publish thin (~35-word) profiles, fabricate missing fees/placements/cutoffs, or expand the `32`-page `adAllowList`. All `71,023` PostgreSQL `cf_colleges` records remain live and accessible to users while unenriched profiles remain `noindex, follow`.

---

## 1. Reconciliation: Stale Local Snapshot vs. Live Database (`71,023` Records) & `29` vs. `31`

| Dataset Layer | Count | Status & Verified Scope |
|---|---|---|
| Live PostgreSQL `cf_colleges` | **`71,023`** | Live user-accessible directory (`minCompleteness >= 50`: `0`, `>= 40`: `125`, `>= 30`: `326`; `cf_fees`: `0`, `cf_cutoffs`: `0`, `cf_placements`: `0`, `cf_programs`: `0`) |
| Static Snapshot `indexable-colleges.json` | **`393`** | Prerendered static HTML stubs (~33–49 `#root` words today), currently `noindex, follow` (`CF_INDEX_COLLEGES=false`) |
| `data_completeness_score >= 60` Total | **`31`** | Contains **`29`** canonical institutions with populated `directory` metadata **plus `2`** excluded entries without `directory`: `all-india-institute-of-medical-sciences-delhi` (duplicate of New Delhi) and `indian-institute-of-management-ahmedabad-u-1016` (legacy 301 alias) |
| **Tranche 1 Eligible Candidates** | **`29`** | Exact 29 college URLs listed in `gsc-indexing-audit/CAREERPILOT_MISSING_SITEMAP_URLS.csv` |

---

## 2. Publication Readiness Gates (Must Hold Before Indexing Any College URL)

Every promoted college profile must satisfy **all 6 requirements** before inclusion in `college-publication.json` and `sitemaps/colleges-1.xml`:
1. **Normalized Canonical & AISHE Identity Match**: `publishedCollege` matches exact `directory.aishe_code` and `college.name`.
2. **Minimum Verified Unique Body Content (`>= 200` words in raw `#root`)**: Derived purely from statutory AISHE/NIRF/JoSAA/MCC/institutional filings (admissions process, campus location, programmes verified, statutory recognition).
3. **Verified Child Datasets**: Populated `cf_programs` and verified fee/cutoff/placement source links (`sourceUrl` + `verifiedOn`) — missing child datasets stay explicitly omitted rather than estimated.
4. **Data Accuracy Checks**: Automated schema & cross-check ensuring NIRF year, AISHE code, official admission authority URL, and normalized slug (`normalizeCollegeSlug`) pass build-time validation.
5. **Original Editorial Contribution**: Clear admissions-pathway summary (`admissionFact`), statutory verification date (`verifiedOn`), and methodology cross-link (`/colleges/data-and-methods`).
6. **Non-Monetized Launch**: Keep all college detail pages excluded from `adAllowList.shared.mjs` during and immediately after Tranche 1 sitemap launch.

---

## 3. Initial `29` Verified Candidate Profiles (Tranche 1 Roadmap)

For every candidate below, **Available Information** includes `AISHE Code`, `Institution Category`, `State / District`, `Snapshot Score`, and official `NIRF` standing where present; **Missing Information Currently Blocking Indexing** includes live `cf_programs` = `0`, `cf_fees` = `0`, `cf_cutoffs` = `0`, `cf_placements` = `0`, and verified `college-publication.json` entry (`admissionFact` + `sourceUrl` + `verifiedOn` + `>= 200`-word raw SSR/static content). **Current Readiness**: `Conditional / Blocked (noindex, follow)` | **Current Sitemap Eligibility**: `Ineligible until enriched & post-AdSense approved`.

| # | Normalized URL Slug | Institution Name | AISHE | State / District | Score | Required Primary Official Sources | Original Editorial Deliverable Required |
|---|---|---|---|---|---|---|---|
| 1 | `/colleges/indian-institute-of-science-bangalore` | Indian Institute of Science, Bangalore | `U-0220` | Karnataka / Bengaluru Urban | 100 | IISc Admissions (`iisc.ac.in`), NIRF India Rankings, AISHE | UG/PG research admissions pathways (JEE Adv/GATE/JAM) + programme verification |
| 2 | `/colleges/indian-institute-of-technology-madras` | Indian Institute of Technology, Madras | `U-0456` | Tamil Nadu / Chennai | 100 | JoSAA OR-CR (`josaa.nic.in`), `iitm.ac.in`, NIRF #1 | B.Tech/BS intake & JoSAA/GATE channel guide (non-estimated) |
| 3 | `/colleges/indian-institute-of-technology-bombay` | Indian Institute of Technology, Bombay | `U-0306` | Maharashtra / Mumbai | 100 | JoSAA OR-CR, `iitb.ac.in`, NIRF #2 | Engineering/Design (UCEED) admissions structure & verified fee brochure |
| 4 | `/colleges/indian-institute-of-technology-delhi` | Indian Institute of Technology, Delhi | `U-0100` | Delhi / South | 100 | JoSAA OR-CR, `home.iitd.ac.in`, NIRF #2 | Verified UG/PG departments & statutory seat matrix notes |
| 5 | `/colleges/indian-institute-of-technology-roorkee` | Indian Institute of Technology, Roorkee | `U-0560` | Uttarakhand / Haridwar | 95 | JoSAA OR-CR, `iitr.ac.in`, NIRF #1 Arch | Architecture (AAT)/B.Tech admissions process & fee bulletin |
| 6 | `/colleges/national-institute-of-technology-calicut` | National Institute of Technology, Calicut | `U-0263` | Kerala / Kozhikode | 95 | JoSAA/CSAB (`nitc.ac.in`), DASA, NIRF #2 Arch | Home-State vs Other-State quota explanation & fee schedule |
| 7 | `/colleges/national-law-school-of-india-university-bangalore` | National Law School of India University, Bangalore | `U-0238` | Karnataka / Bengaluru Urban | 93 | Consortium of NLUs (CLAT), `nls.ac.in`, NIRF Law | BA LLB (Hons)/NLSAT admissions summary & fee notification |
| 8 | `/colleges/hindu-college` | Hindu College | `C-6377` | Delhi / North | 80 | Delhi University CSAS (`admission.uod.ac.in`), NIRF #1 Colleges | CUET-UG subject mapping & DU CSAS allocation notes |
| 9 | `/colleges/indira-gandhi-national-open-university` | Indira Gandhi National Open University | `U-0104` | Delhi / South | 75 | `ignou.ac.in`, UGC-DEB, NIRF #1 Open Univ | ODL/Online admission cycles, ABC ID & regional centre guidance |
| 10 | `/colleges/jamia-hamdard` | Jamia Hamdard | `U-0107` | Delhi / South | 75 | `jamiahamdard.edu`, MCC/NEET, NIRF #1 Pharmacy | MBBS (NEET MCC)/B.Pharm statutory counselling & accreditation guide |
| 11 | `/colleges/symbiosis-skills-and-professional-university` | SYMBIOSIS SKILLS AND PROFESSIONAL UNIVERSITY | `U-0979` | Maharashtra / Pune | 75 | `sspu.ac.in`, UGC, NIRF Skills Univ #1 | Skill-based degree model & AICTE/UGC approval breakdown |
| 12 | `/colleges/birla-institute-of-technology-and-sciences-pilani` | Birla Institute of Technology & Sciences, Pilani | `U-0391` | Rajasthan / Jhunjhunu | 75 | `bitsadmission.com`, NIRF #2 Pharmacy | BITSAT score/iteration admissions flow & statutory notices |
| 13 | `/colleges/national-dairy-research-institute-karnal` | National Dairy Research Institute, Karnal | `U-0171` | Haryana / Karnal | 75 | ICAR (`icar.org.in`), `ndri.res.in`, NIRF Agri #2 | ICAR AIEEA UG/PG Dairy Technology admission notes |
| 14 | `/colleges/indian-institute-of-technology-kharagpur` | Indian Institute of Technology, Kharagpur | `U-0573` | West Bengal / Paschim Medinipur | 75 | JoSAA OR-CR, `iitkgp.ac.in`, NIRF #3 Law/Engg | B.Tech/LLB/B.Arch dual-channel admission guide |
| 15 | `/colleges/maulana-azad-institute-of-dental-sciences` | Maulana Azad Institute of Dental Sciences | `C-28507` | Delhi / Central | 75 | MCC (`mcc.nic.in`), DU FMSC, NIRF #3 Dental | NEET UG BDS AIQ vs DU 85% quota eligibility notes |
| 16 | `/colleges/indian-institute-of-engineering-science-and-technology-shibpur` | IIEST Shibpur | `U-0584` | West Bengal / Howrah | 75 | JoSAA/CSAB, `iiests.ac.in`, NIRF #4 Arch | CFTI/NIT-tier JoSAA Home-State WB quota explanation |
| 17 | `/colleges/indian-institute-of-technology-kanpur` | Indian Institute of Technology, Kanpur | `U-0517` | Uttar Pradesh / Kanpur Nagar | 75 | JoSAA OR-CR, `iitk.ac.in`, NIRF #4 Engg | B.Tech/BS flexible curriculum & official fee bulletin |
| 18 | `/colleges/indian-institute-of-technology-hyderabad` | Indian Institute of Technology, Hyderabad | `U-0013` | Telangana / Medak | 75 | JoSAA OR-CR, `iith.ac.in`, NIRF #6 Innovation | UG/M.Des/B.Tech AI curriculum & admissions summary |
| 19 | `/colleges/all-india-institute-of-medical-sciences-new-delhi` | All India Institute of Medical Sciences, New Delhi | `U-0096` | Delhi / South | 70 | MCC (`mcc.nic.in`), AIIMS Exams, NIRF #1 Medical | 100% AIQ NEET-UG MBBS & INI-CET statutory overview |
| 20 | `/colleges/national-law-university-delhi` | National Law University, Delhi | `U-0111` | Delhi / South West | 70 | `nludelhi.ac.in` (AILET), NIRF #2 Law | AILET-exclusive (non-CLAT) BA LLB/LLM admissions structure |
| 21 | `/colleges/jawaharlal-institute-of-post-graduate-medical-education-and-research-puducherry` | JIPMER, Puducherry | `U-0368` | Puducherry / Puducherry | 70 | MCC (`mcc.nic.in`), `jipmer.edu.in`, NIRF #4 Medical | Open vs Puducherry Internal domicile quota rules via MCC |
| 22 | `/colleges/gujarat-national-law-university-gandhinagar` | Gujarat National Law University, Gandhinagar | `U-0134` | Gujarat / Gandhinagar | 70 | CLAT (`consortiumofnlus.ac.in`), `gnlu.ac.in`, NIRF #5 Law | CLAT seat matrix & UG/PG law programmes verification |
| 23 | `/colleges/university-of-delhi` | University of Delhi | `U-0120` | Delhi / North | 70 | `admission.uod.ac.in` (CSAS), UGC, NIRF #5 | CUET-UG/PG central admissions framework & constituent colleges link |
| 24 | `/colleges/miranda-house` | Miranda House | `C-6355` | Delhi / North | 60 | DU CSAS (`mirandahouse.ac.in`), NIRF #2 Colleges | CUET-UG Arts/Science admissions & NAAC accreditation facts |
| 25 | `/colleges/hans-raj-college` | Hans Raj College | `C-6425` | Delhi / North | 60 | DU CSAS (`hansrajcollege.ac.in`), NIRF #3 Colleges | Commerce/Science/Humanities CUET combination guide |
| 26 | `/colleges/jss-college-of-pharmacy` *(snapshot slug `jss-college-of-pharmacy-c-35006` normalized)* | JSS College of Pharmacy | `C-35006` | Tamil Nadu / The Nilgiris | 60 | PCI (`pci.nic.in`), `jssuni.edu.in`, NIRF #4 Pharmacy | B.Pharm/Pharm.D PCI approval & state/deemed counselling notes |
| 27 | `/colleges/kirori-mal-college` | Kirori Mal College | `C-6385` | Delhi / North | 60 | DU CSAS (`kmcollege.ac.in`), NIRF #4 Colleges | CUET-UG allocation rules & statutory course list |
| 28 | `/colleges/st-stephenss-college` | St. Stephens's College | `C-22470` | Delhi / North | 60 | DU CSAS + `ststephens.edu`, NIRF #5 Colleges | DU minority vs general seat admission protocol (statutory notices) |
| 29 | `/colleges/ramkrishna-mission-vivekananda-centenary-college` | Ramkrishna Mission Vivekananda Centenary College | `C-43402` | West Bengal / North 24 Parganas | 60 | `rkmvccrahara.org`, WBCAP, NIRF #6 Colleges | UG/PG Science honours intake & autonomous college status |

---

## 4. Phased Post-AdSense Rollout Architecture
1. **Data Enrichment & Snapshot Re-Sync**: Backfill verified `cf_fees`, `cf_cutoffs`, `cf_placements`, and `cf_programs` for the `29` Tranche 1 colleges in PostgreSQL, then regenerate `indexable-colleges.json` + populate `college-publication.json`.
2. **Template Upgrade**: Expand `postbuild.js` college profile rendering so verified profiles output `>= 200` unique verified words (`fees`, `programs`, `NIRF`, `admissions portal`) in `#root`.
3. **Sitemap Index Transition (Only When `ready.length > 0`)**:
   - Promote `/sitemap.xml` to a category `<sitemapindex>` referencing `sitemaps/sitemap-core.xml`, `sitemaps/sitemap-guides.xml`, `sitemaps/sitemap-resources.xml`, and `sitemaps/colleges-1.xml` (chunked `<= 5,000` URLs per file).
   - Expand in controlled tranches: `29` Tranche 1 -> `~125` (`minCompleteness >= 40`) -> `~326` (`minCompleteness >= 30`), leaving `~70,600+` sparse AISHE records permanently `noindex, follow` for user lookup only.
