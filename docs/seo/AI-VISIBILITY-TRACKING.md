# CareerPilot AI Search Visibility & Discovery Tracking Runbook

**Owner:** Mantu Kumar (`mantu@careerpilot.software`)  
**Canonical Origin:** `https://careerpilot.software`  
**Last Updated:** 2026-11-25  
**Companion Reference:** [`docs/seo/AI-CRAWLERS.md`](./AI-CRAWLERS.md)

---

## 1. Strategic Reality Note on `/llms.txt`

> **Experiment Classification: LOW CONFIDENCE (Keep Light, Measure Empirically)**  
> As of late 2026, `/llms.txt` does **not** carry a universal consumption or ranking guarantee across Google AI Mode / AI Overviews, OpenAI Search (`OAI-SearchBot` / `ChatGPT-User`), Perplexity (`PerplexityBot`), Anthropic (`Claude-SearchBot`), or Microsoft Copilot (`Bingbot`). Treat [`frontend/public/llms.txt`](../../frontend/public/llms.txt) purely as a clean, maintained 19-link curated markdown summary for specialized agents that optionally inspect it. Real AI-search inclusion depends on:
> 1. Unblocked crawlability in `robots.txt` + HTTP 200 SSR HTML parity,
> 2. Fresh `sitemap.xml` discovery + Bing IndexNow pings,
> 3. Question-structured headings, compact answer-first summaries (40–60 words), verifiable Key Facts tables, and consistent visible-to-JSON-LD metadata, and
> 4. E-E-A-T accountability pages (`/methodology`, `/editorial-policy`, `/corrections`, `/about`).

---

## 2. Target 30 Long-Tail Indian Student Queries

These 30 non-branded queries target real indexable pages currently in `https://careerpilot.software/sitemap.xml` (gated `/colleges/predictor` is excluded while `CF_PREDICTOR_DATA_READY=false`).

### A. Entrance Exams (10 Queries)
| ID | Target Long-Tail Query | Primary Target URL |
|---|---|---|
| Q01 | `jee main 2026 marking scheme and total marks for btech` | `/exams/jee-main` |
| Q02 | `how many attempts are allowed in jee main per year` | `/exams/jee-main` |
| Q03 | `jee advanced maximum consecutive attempts rule after class 12` | `/exams/jee-advanced` |
| Q04 | `neet ug 2026 total marks physics chemistry biology section pattern` | `/exams/neet-ug` |
| Q05 | `gate exam score validity period in years for mtech and psu` | `/exams/gate` |
| Q06 | `cat exam negative marking rule for tita vs mcq questions` | `/exams/cat` |
| Q07 | `upsc cse prelims gs paper 1 and csat qualifying percentage` | `/exams/upsc-cse` |
| Q08 | `cuet ug 2026 exam pattern marking scheme and official portal` | `/exams/cuet-ug` |
| Q09 | `clat ug exam negative marking 0.25 rule and sections` | `/exams/clat` |
| Q10 | `bitsat vs wbjee eligibility marks criteria for btech admissions` | `/exams/bitsat` & `/exams/wbjee` |

### B. Class 10 / 12 Streams, Tools & Study Guides (10 Queries)
| ID | Target Long-Tail Query | Primary Target URL |
|---|---|---|
| Q11 | `how to choose between science commerce and arts after class 10 india` | `/guides/choose-stream-after-class-10` |
| Q12 | `pcm vs pcb vs pcmb subject combination pros and cons class 11 india` | `/guides/pcm-vs-pcb-vs-pcmb` |
| Q13 | `commerce careers after 12th without maths ca cs cma options india` | `/guides/commerce-careers-after-12th` |
| Q14 | `how to convert jee main nta percentile to approximate air rank formula` | `/tools/rank-predictor` |
| Q15 | `josaa round 1 vs round 6 closing rank movement reality for nit` | `/guides/josaa-round-wise-cutoff-trends` |
| Q16 | `neet ug 15 percent aiq vs 85 percent state quota counselling rules` | `/guides/neet-ug-counselling-state-vs-all-india-quota` |
| Q17 | `how to read nirf college rankings parameters tlr rpc go oi perception` | `/guides/understanding-nirf-rankings` |
| Q18 | `how to verify college placement package reality ctc vs median salary india` | `/guides/college-placement-statistics-reality` |
| Q19 | `how to choose engineering college in india fees accreditation vs placement` | `/guides/how-to-choose-college-india` |
| Q20 | `ats friendly fresher resume and internship checklist for indian btech students` | `/guides/fresher-resume-guide-india` & `/guides/getting-first-internship` |

### C. Career Roadmaps & Institutional Verification (10 Queries)
| ID | Target Long-Tail Query | Primary Target URL |
|---|---|---|
| Q21 | `software engineer roadmap in india skills dsa projects and placements` | `/careers/software-engineer` |
| Q22 | `data scientist career path in india python statistics ml portfolio` | `/careers/data-scientist` |
| Q23 | `mbbs doctor career pathway in india neet ug internship to pg specialization` | `/careers/doctor` |
| Q24 | `chartered accountant icai new scheme 2 year articleship stages india` | `/careers/chartered-accountant` |
| Q25 | `ias ips civil services roadmap in india after graduation upsc stages` | `/careers/civil-services` |
| Q26 | `commercial lawyer roadmap india 5 year nlu clat vs 3 year llb bar exam` | `/careers/commercial-lawyer` |
| Q27 | `linkedin profile optimization guide for college freshers in india` | `/guides/linkedin-profile-guide-students` |
| Q28 | `campus placement preparation timeline 6 months dsa aptitude projects` | `/guides/campus-placement-preparation-plan` |
| Q29 | `how to check ugc aicte naac nirf accreditation before college admission` | `/colleges` & `/methodology` |
| Q30 | `why jee percentile to rank calculators cannot use fixed total applicants` | `/tools/rank-predictor` & `/colleges/predictor/methodology` |

---

## 3. Weekly Manual Citation Tracker (5 Answer Engines)

Run this check every **Monday (clean logged-out/incognito session, India region `IN` / IST)** across at least a rotating 10-query subset (full 30 queries monthly; Track 1–10 weekly for core hubs):

1. **Google AI Mode / AI Overviews** (`google.co.in` signed-out mobile/desktop)
2. **ChatGPT Search** (`chatgpt.com` with web search enabled)
3. **Perplexity** (`perplexity.ai` default search)
4. **Microsoft Copilot** (`copilot.microsoft.com` / Bing Search)
5. **Claude Search** (`claude.ai` web search enabled)

### Weekly Tracker Log Template

| Week (YYYY-MM-DD) | Query ID | Engine | CareerPilot Cited? | Cited URL | Link Position (`inline` / `source-drawer` / `none`) | Claim Accuracy (`exact` / `paraphrase` / `stale`) | Follow-up Action |
|---|---|---|---|---|---|---|---|
| `2026-12-01` | Q01 | Google AI Mode | `Y / N` | `https://careerpilot.software/...` | `inline` | `exact` | None |
| `2026-12-01` | Q01 | ChatGPT | `Y / N` | `—` | `none` | `—` | Inspect Bing IndexNow crawl status |
| `2026-12-01` | Q01 | Perplexity | `Y / N` | `—` | `none` | `—` | Check `PerplexityBot` crawl logs / Key Facts table clarity |
| `2026-12-01` | Q14 | Copilot | `Y / N` | `—` | `none` | `—` | Verify `/tools/rank-predictor` Bing indexing |
| `2026-12-01` | Q24 | Claude | `Y / N` | `—` | `none` | `—` | Check `Claude-SearchBot` access & ICAI wording |

**Weekly KPIs:**
- **Overall Citation Rate:** `(Total 'Y' across tested cells) / (Total tested cells) × 100%`
- **Canonical Accuracy Rate:** `% of cited URLs pointing cleanly to canonical https://careerpilot.software/... URLs without 301 hops`
- **Zero-Hallucination Audit:** Verify cited numbers match our Key Facts tables and official authorities (`/corrections` SLA within 48h if an outdated claim appears on CareerPilot).

---

## 4. Analytics & Referrer Segments (GA4 `G-BMRTGJ05V0` / Plausible)

CareerPilot loads Google Analytics 4 (`G-BMRTGJ05V0`) in `frontend/index.html` (deferred 3s after `window.load`). Note that in-app mobile WebViews (e.g., native ChatGPT or Perplexity iOS/Android apps) sometimes strip `Referer`, while web clickouts preserve `session_source` or `utm_source=chatgpt.com`.

### A. Exact AI Answer Engine Referrer Regex
Use this case-insensitive regex in **GA4 Explorations (`Session source` or `Page referrer`)** and **Custom Channel Groups (`AI Search`)**:

```regex
^(.+\.)?(chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)$
```

### B. Multi-Engine Discovery + AI Combined Regex
Use this broader regex to compare all non-Google discovery engines tracked in this rollout:

```regex
^(.+\.)?(chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai|bing\.com|search\.brave\.com|duckduckgo\.com)$
```

### C. Recommended GA4 Setup Steps
1. Open **GA4 -> Admin -> Data display -> Channel groups -> Create new channel group** (`Organic + AI Discovery`).
2. Add rule **AI Answer Engines**:
   - Condition 1: `Source` matches regex `^(.+\.)?(chatgpt\.com|perplexity\.ai|gemini\.google\.com|copilot\.microsoft\.com|claude\.ai)$`
   - OR Condition 2: `Session source` equals `chatgpt.com` (captures OpenAI's automatic `utm_source=chatgpt.com` parameter).
3. Add rule **Alternative Search Engines**:
   - `Source` matches regex `^(.+\.)?(bing\.com|search\.brave\.com|duckduckgo\.com)$`
4. Create a saved **Exploration (`Landing page + Session source`)** filtered to the combined regex, tracking:
   - `Sessions`, `Engaged sessions`, `Engagement rate`, `Average engagement time per session`, and key events (assessment starts / rank calculator interaction).
5. **If migrating to Plausible later:** Add `Goals -> Custom Dimensions` or filter `Referrers` directly on `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai`, `bing.com`, `search.brave.com`, and `duckduckgo.com`.

---

## 5. Google Search Console, Bing Webmaster Tools & IndexNow Checklist

Verification meta tags already shipped in `frontend/index.html`:
- Google Search Console: `<meta name="google-site-verification" content="YbF4tqzM25-KqyQExo9KUPZENU0NN_JwLA6HYPdMpEM" />`
- Bing Webmaster Tools: `<meta name="msvalidate.01" content="56596A1B402F5F653EEC7D8663BCCADE" />`
- IndexNow Key File: `https://careerpilot.software/e7b9a528c41f4a98b1e2d7c0f3a65b8e.txt`

### Verification & Monitoring Checklist
- [ ] **Google Search Console (`https://careerpilot.software/`):**
  - [ ] Confirm Domain / URL-prefix property verified via `YbF4tqzM25-KqyQExo9KUPZENU0NN_JwLA6HYPdMpEM`.
  - [ ] Submit sitemap `https://careerpilot.software/sitemap.xml` and confirm `61` discovered URLs match build count (and `0` `noindex` URLs submitted).
  - [ ] Inspect `/`, `/exams/jee-main`, `/careers/software-engineer`, `/tools/rank-predictor`, `/guides/choose-stream-after-class-10`, `/methodology` in **URL Inspection** -> check rendered screenshot + Rich Results (`FAQPage`, `Article`, `BreadcrumbList`, `WebApplication`).
  - [ ] Confirm `/colleges/predictor` and `/colleges/bogus-slug-xyz-99999` remain excluded (`noindex` / `404`).
- [ ] **Bing Webmaster Tools (`https://careerpilot.software/`):**
  - [ ] Confirm site verified via `msvalidate.01` (`56596A1B402F5F653EEC7D8663BCCADE`).
  - [ ] Submit `https://careerpilot.software/sitemap.xml` (do **not** submit gated empty child sitemaps).
  - [ ] Confirm **IndexNow** key `e7b9a528c41f4a98b1e2d7c0f3a65b8e` is recognized in Bing Webmaster -> IndexNow tab.
  - [ ] After merging changes touching `frontend/**` to `main`, confirm GitHub Action [`.github/workflows/indexnow.yml`](../../.github/workflows/indexnow.yml) succeeds cleanly (`HTTP 200/202`) and only submits URLs whose SHA-256 `#root` content hash changed.
- [ ] **Brave Search & DuckDuckGo:**
  - [ ] Confirm `robots.txt` allows `*` (includes Bravebot / DuckDuckBot) and explicit `User-agent: DuckDuckBot` `Allow: /` rule resolves `200 OK` on live `https://careerpilot.software/robots.txt`.
- [ ] **Monthly Health Review (1st Monday of each month):**
  - [ ] Re-verify `Last verified` dates on all 10 Exam Hubs, 6 Career Hubs, and 12 Guides (`docs/seo/HUB-FACTCHECK.md`), then run `UPDATE_CONTENT_HASHES=1 npm --prefix frontend run build` and sync `frontend/public/sitemap.xml`.
  - [ ] Re-verify external portal links via HTTP checks before modifying any official URLs.
