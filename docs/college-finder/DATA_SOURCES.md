# College Finder Data Sources

## Overview

The College Finder feature uses data from the following public sources. This repository does **not** track the raw data files (they are in `.gitignore` as `data/`). Follow the instructions below to obtain or regenerate them.

---

## Data Files (not tracked — obtain separately)

| File | Source | Description |
|------|--------|-------------|
| `data/aishe_colleges.csv` | AISHE (All India Survey on Higher Education), Ministry of Education | List of accredited higher education institutions in India. Download from https://aishe.gov.in/aishe/home |
| `data/nirf_rankings.json` | NIRF (National Institutional Ranking Framework), MoE | Rankings data. Download from https://www.nirfindia.org/Rankings |

## How to Obtain the Data

1. **AISHE Data:**
   - Visit https://aishe.gov.in/aishe/home
   - Download the latest Consolidated College-Level Data (CSV format)
   - Place it at `data/aishe_colleges.csv`

2. **NIRF Rankings:**
   - Visit https://www.nirfindia.org/Rankings
   - Download JSON or convert the PDF rankings table
   - Place it at `data/nirf_rankings.json`

## Data Pipeline

After placing data files, run the seed script:
```bash
cd backend/auth-service
npx ts-node scripts/seed-colleges.ts
```

This populates the `colleges` collection/table in the configured database.

## License

AISHE data is published by the Ministry of Education, Government of India, under an open government data license. NIRF data is publicly available for non-commercial educational use.

## Data Freshness

- AISHE: updated annually (latest: 2021-22)
- NIRF: updated annually (latest: 2024)
- Last seeded: see `docs/migrations/` for the migration timestamp
