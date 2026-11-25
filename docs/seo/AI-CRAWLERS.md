# AI Crawlers & Search Bot Policy

**Document:** `docs/seo/AI-CRAWLERS.md`  
**Target Domain:** `https://careerpilot.software` (`frontend/public/robots.txt`)  
**Official Vendor Docs Checked:** `2026-11-25`

---

## 1. Search & AI Answer Crawlers Allowed in `robots.txt`

Every active crawler group in `robots.txt` uses `Allow: /` paired with `Disallow: /api/` so RFC 9309 group precedence never exposes API routes while allowing full access to prerendered HTML pages (`noindex` directives remain readable on private/gated routes).

| Token | Vendor | Purpose | Official Documentation URL | IP Verification / Directory URL | Verified Date |
|---|---|---|---|---|---|
| `Googlebot` | Google | Google Search web indexing & AI Overviews / AI Mode grounding | https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers | Published in Google crawler docs (common crawlers IP JSON) | 2026-11-25 |
| `Bingbot` | Microsoft | Bing Search indexing & Copilot search grounding | https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0 | Published in Bing Webmaster documentation | 2026-11-25 |
| `OAI-SearchBot` | OpenAI | ChatGPT search indexing & link discovery | https://developers.openai.com/api/docs/bots | https://openai.com/searchbot.json | 2026-11-25 |
| `ChatGPT-User` | OpenAI | User-triggered live fetches from ChatGPT queries | https://developers.openai.com/api/docs/bots | https://openai.com/chatgpt-user.json | 2026-11-25 |
| `PerplexityBot` | Perplexity | Search index crawler for Perplexity citations | https://docs.perplexity.ai/docs/resources/perplexity-crawlers | Published in Perplexity Crawlers docs | 2026-11-25 |
| `Perplexity-User` | Perplexity | User-initiated fetches from Perplexity queries | https://docs.perplexity.ai/docs/resources/perplexity-crawlers | Published in Perplexity Crawlers docs | 2026-11-25 |
| `Claude-SearchBot` | Anthropic | Search indexing crawler for Claude web search | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler | Published in Anthropic crawler support docs | 2026-11-25 |
| `Claude-User` | Anthropic | User-initiated fetches when Claude answers a query | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler | Published in Anthropic crawler support docs | 2026-11-25 |
| `Applebot` | Apple | Apple Search, Siri, and Spotlight web indexing | https://support.apple.com/en-us/119829 | Published in Applebot support docs | 2026-11-25 |
| `DuckDuckBot` | DuckDuckGo | DuckDuckGo web indexing | https://duckduckgo.com/duckduckgo-help-pages/results/duckduckbot | Published in DuckDuckGo Help Pages | 2026-11-25 |

*(Additional traditional search engines kept in `robots.txt`: `Baiduspider`, `YandexBot`. High-volume SEO scraper bots kept blocked with `Disallow: /`: `AhrefsBot`, `SemrushBot`, `DotBot`, `MJ12bot`.)*

---

## 2. Training-Only Crawler Tokens (Commented Out Pending Mantu's Decision)

The following tokens are documented in `robots.txt` as comments ONLY (neither explicitly allowed nor disallowed, so they currently inherit the wildcard `User-agent: *` rule):

| Token | Vendor | Purpose | Official Documentation URL | IP Verification / Notes | Verified Date |
|---|---|---|---|---|---|
| `GPTBot` | OpenAI | Foundation model pretraining / training corpus collection | https://developers.openai.com/api/docs/bots | https://openai.com/gptbot.json | 2026-11-25 |
| `ClaudeBot` | Anthropic | Model training web crawler | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler | Documented alongside `Claude-SearchBot` / `Claude-User` | 2026-11-25 |
| `Google-Extended` | Google | Controls Gemini Apps / Vertex AI grounding & model improvement opt-out | https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers | Also listed in Google common/special-case crawler docs | 2026-11-25 |
| `CCBot` | Common Crawl | Open archival web crawl used by many model pretraining datasets | https://commoncrawl.org/ccbot | Published in Common Crawl CCBot documentation | 2026-11-25 |
| `Applebot-Extended` | Apple | Apple Intelligence generative model training opt-out control | https://support.apple.com/en-us/119829 | Documented in Applebot opt-out section | 2026-11-25 |

### Founder Decision Note: Should Training-Only Bots Be Allowed or Blocked?
1. **Blocking (`Disallow: /`)** protects original guides, PYQ commentary, and curated structured summaries from entering base training weights without attribution or referral clicks.
2. **Note on `Google-Extended`:** disallowing `Google-Extended` does not block standard Google Search indexing (`Googlebot`), though Google notes it affects Gemini model training and certain generative AI features.
3. **Allowing (leaving unblocked)** increases prior exposure of the CareerPilot brand name and Indian entrance-exam entity associations inside future foundation model weights, helping counteract the "career pilot" aviation name ambiguity.
4. **Bandwidth cost:** unlike `OAI-SearchBot`/`ChatGPT-User` or `PerplexityBot`, training crawlers can generate bursty crawl traffic on static assets without sending immediate user clicks.
5. **Recommended next step for Mantu:** Keep them commented out right now while search-bot citations are baseline-tracked; explicitly `Disallow: /` only if crawl bandwidth spikes or if you decide to restrict training reuse while keeping all 10 search/answer crawlers above `Allow: /`.
