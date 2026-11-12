# College Finder — API Reference (API.md)

> **Base URL:** `/api/v1/colleges` and `/api/v1/cf`  
> **Service:** `auth-service` (port 5001 / public gateway)  
> **Version:** 1.0 (Phase 4 Hardened)  
> **Last Updated:** 2026-11-01  

---

## 1. Architectural Overview & Security Guarantees

All College Finder endpoints are accessible under both `/api/v1/colleges` (canonical RECON mount) and `/api/v1/cf` (dedicated prefix). Existing legacy routes (`/api/v1/colleges/public`, `featured`, `top`, etc.) remain untouched to guarantee 100% backward compatibility.

### Security & Hardening Controls

| Policy | Implementation | Rule Guarantee |
|---|---|---|
| **Rate Limiting** | `express-rate-limit` with standard HTTP headers (`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`) | Public Directory & Detail: 100/15min; Suggest: 60/min; Public API (`/public/v1/*`): 60/min; Compare: 30/min; Shortlist: 60/15min; Admin: 60/15min |
| **Strict Input Validation** | Joi v17 middleware validation on `req.query`, `req.params`, and `req.body` | Strips unknown fields, enforces canonical values, returns structured `400` errors (never unhandled `500`) |
| **Search Safety** | Automatic regex & SQL wildcards escaping (`%` and `_`) | Prevents wildcards DOS and SQL injection via parameterized queries |
| **Field Whitelisting** | Public projection excludes internal IDs (`source_id`), audit trails, and review queues | Status = `'hidden'` records are completely excluded from search, suggest, detail, and compare |
| **Provenance Metadata** | Every fee, placement, cutoff, and ranking carries provenance details | Shape: `{ value, academicYear / year, source_name, source_url, verified_status }`. Four-state scheme: `official_source` (imported from official published authority), `verified` (checked by admin), `unverified` (default for admin-entered rows), `disputed`. Missing data is `null` or `[]`, never `0` |
| **Disambiguation** | Autocomplete suggestions and search hits include identity metadata | Always returns `district`, `state`, and `institutionCategory` |
| **Shortlist Isolation** | Row-level tenant isolation by `req.user.userId` | User A cannot inspect, modify, or delete User B's bookmarks. Idempotent bookmarking |
| **Admin Audit Trail** | Every admin create, update, or delete writes an entry to `cf_change_log` | Records `changed_by`, `changed_at`, `action`, `old_value`, and `new_value`. Immutability on `aishe_code` |
| **HTTP Caching** | Public cache headers on idempotent discovery routes | `Cache-Control: public, max-age=60` on suggest, filter options, and detail GET routes |

---

## 2. Standard Error Format

All validation and route errors conform to the standard CarrierPilot error schema:

```json
{
  "success": false,
  "message": "\"page\" must be at least 1",
  "errors": [
    {
      "field": "page",
      "message": "\"page\" must be at least 1"
    }
  ]
}
```

### Common HTTP Status Codes

- `200 OK`: Request succeeded.
- `201 Created`: Resource created successfully (e.g. admin college creation).
- `400 Bad Request`: Validation failure on query parameters, path params, or request body.
- `401 Unauthorized`: Missing, expired, or invalid JWT Bearer token.
- `403 Forbidden`: Authenticated user lacks required role (`super_admin`, `platform_admin`, `content_manager`).
- `404 Not Found`: Resource does not exist or has `status = 'hidden'`.
- `429 Too Many Requests`: Rate limit exceeded.

---

## 3. Public Discovery & Search Endpoints

### 3.1 Rapid Typeahead Suggestions

Fast autocomplete for search inputs, powered by `pg_trgm` similarity and prefix matching against 71,024 institutions.

- **Route:** `GET /api/v1/colleges/suggest` (alias: `GET /api/v1/cf/search/suggest`)
- **Rate Limit:** 60 requests/minute per IP
- **Cache-Control:** `public, max-age=60`

#### Query Parameters

| Parameter | Type | Required | Default | Constraints | Description |
|---|---|---|---|---|---|
| `q` | `string` | No | `""` | Max 100 characters | Search prefix or partial name |
| `limit` | `integer` | No | `10` | Min 1, Max 30 | Maximum suggestions to return |

#### Request Example
```http
GET /api/v1/cf/search/suggest?q=indian%20institute%20of%20technology&limit=2 HTTP/1.1
Host: localhost:5001
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "data": {
    "query": "indian institute of technology",
    "normalizedQuery": "indian institute of technology",
    "suggestions": [
      {
        "id": "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
        "aisheCode": "U-0456",
        "slug": "indian-institute-of-technology-madras-chennai-tamil-nadu",
        "name": "Indian Institute of Technology Madras",
        "city": "Chennai",
        "district": "Chennai",
        "state": "tamil nadu",
        "institutionCategory": "university",
        "latestNirfRank": 1,
        "latestNirfBand": null,
        "latestNirfYear": 2025,
        "isNirfRanked": true,
        "streams": ["engineering", "management", "humanities"],
        "dataCompletenessScore": 35
      },
      {
        "id": "d2b3c4d5-e6f7-8901-b2c3-d4e5f6a7b8c9",
        "aisheCode": "U-0100",
        "slug": "indian-institute-of-technology-delhi-south-delhi",
        "name": "Indian Institute of Technology Delhi",
        "city": "New Delhi",
        "district": "South",
        "state": "delhi",
        "institutionCategory": "university",
        "latestNirfRank": 2,
        "latestNirfBand": null,
        "latestNirfYear": 2025,
        "isNirfRanked": true,
        "streams": ["engineering", "management"],
        "dataCompletenessScore": 35
      }
    ]
  }
}
```

---

### 3.2 Facet Filter Choices

Returns dynamic aggregate counts across all 71,024 active institutions to populate frontend filter sidebars.

- **Route:** `GET /api/v1/colleges/facets` (alias: `GET /api/v1/cf/colleges/filters`)
- **Rate Limit:** 100 requests / 15 minutes per IP
- **Cache-Control:** `public, max-age=60` (plus in-memory cache with 1-hour TTL and admin invalidation)

#### Request Example
```http
GET /api/v1/cf/colleges/filters HTTP/1.1
Host: localhost:5001
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "data": {
    "states": [
      { "state": "andhra pradesh", "count": 2980 },
      { "state": "delhi", "count": 395 },
      { "state": "karnataka", "count": 4820 },
      { "state": "tamil nadu", "count": 4120 },
      { "state": "uttar pradesh", "count": 9210 }
    ],
    "categories": [
      { "category": "college", "count": 46500 },
      { "category": "standalone", "count": 13100 },
      { "category": "university", "count": 11424 }
    ],
    "streams": [
      { "stream": "arts_science", "count": 28500 },
      { "stream": "engineering", "count": 8200 },
      { "stream": "management", "count": 6900 },
      { "stream": "medical", "count": 2400 },
      { "stream": "pharmacy", "count": 3100 }
    ],
    "nirfCategories": [
      { "category": "overall", "count": 100 },
      { "category": "engineering", "count": 100 },
      { "category": "university", "count": 100 },
      { "category": "college", "count": 100 },
      { "category": "management", "count": 100 }
    ],
    "summary": {
      "totalInstitutions": 71024,
      "nirfRankedCount": 543
    }
  }
}
```

---

### 3.3 Faceted Search

Comprehensive search with multi-parameter filtering, sorting, and pagination across all active colleges.

- **Route:** `GET /api/v1/colleges` (alias: `GET /api/v1/cf/colleges` or `GET /api/v1/cf/`)
- **Rate Limit:** 100 requests / 15 minutes per IP

#### Query Parameters

| Parameter | Type | Required | Default | Constraints | Description |
|---|---|---|---|---|---|
| `q` | `string` | No | `""` | Max 100 characters | Name search query |
| `state` | `string` | No | — | Canonical 36 Indian states/UTs | State filter |
| `district` | `string` | No | — | Max 100 characters | District filter |
| `city` | `string` | No | — | Max 100 characters | City filter |
| `category` | `string` | No | — | `university`, `college`, `standalone` | Institution category |
| `stream` | `string` | No | — | Comma-separated list of valid streams | Filter by offered streams (e.g. `engineering,management`) |
| `nirf_ranked` | `boolean` | No | `false` | `true`, `false` | Restrict to NIRF-ranked institutions |
| `nirf_category`| `string` | No | — | Valid NIRF discipline category | Filter by specific ranked discipline |
| `min_rank` | `integer` | No | — | Min 1, Max 1000 | Minimum rank threshold |
| `max_rank` | `integer` | No | — | Min 1, Max 1000, `max_rank >= min_rank` | Maximum rank threshold |
| `min_completeness` | `integer` | No | — | 0 to 100 | Minimum data completeness score |
| `page` | `integer` | No | `1` | Min 1 | Page number |
| `limit` | `integer` | No | `20` | Min 1, Max 30 | Records per page |
| `sort_by` | `string` | No | `nirf_rank` | `nirf_rank`, `name`, `completeness`, `relevance` | Sort criterion |
| `sort_order` | `string` | No | `asc` | `asc`, `desc` | Sort direction |

#### Request Example
```http
GET /api/v1/cf/colleges?state=tamil%20nadu&category=university&stream=engineering&sort_by=nirf_rank&page=1&limit=2 HTTP/1.1
Host: localhost:5001
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "data": {
    "pagination": {
      "page": 1,
      "limit": 2,
      "total": 42,
      "totalPages": 21
    },
    "colleges": [
      {
        "id": "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
        "aisheCode": "U-0456",
        "slug": "indian-institute-of-technology-madras-chennai-tamil-nadu",
        "name": "Indian Institute of Technology Madras",
        "city": "Chennai",
        "district": "Chennai",
        "state": "tamil nadu",
        "institutionCategory": "university",
        "collegeType": "central_university",
        "management": "central_government",
        "yearEstablished": 1959,
        "streams": ["engineering", "management", "humanities"],
        "latestNirfRank": 1,
        "latestNirfBand": null,
        "latestNirfYear": 2025,
        "isNirfRanked": true,
        "aicteApproved": null,
        "dataCompletenessScore": 35
      },
      {
        "id": "e4f5a6b7-c8d9-0123-e4f5-a6b7c8d90123",
        "aisheCode": "U-0467",
        "slug": "national-institute-of-technology-tiruchirappalli-tiruchirappalli-tamil-nadu",
        "name": "National Institute of Technology Tiruchirappalli",
        "city": "Tiruchirappalli",
        "district": "Tiruchirappalli",
        "state": "tamil nadu",
        "institutionCategory": "university",
        "collegeType": "central_university",
        "management": "central_government",
        "yearEstablished": 1964,
        "streams": ["engineering", "architecture", "management"],
        "latestNirfRank": 9,
        "latestNirfBand": null,
        "latestNirfYear": 2025,
        "isNirfRanked": true,
        "aicteApproved": null,
        "dataCompletenessScore": 35
      }
    ]
  }
}
```

---

### 3.4 College Profile Detail

Fetches the complete profile of an institution including fees, placements, admission cutoffs, programs, and rankings.

- **Route:** `GET /api/v1/cf/colleges/:slugOrId`
- **Rate Limit:** 100 requests / 15 minutes per IP
- **Cache-Control:** `public, max-age=60`

#### Path Parameter

| Parameter | Type | Constraints | Description |
|---|---|---|---|
| `slugOrId` | `string` | Max 200 characters | Unique slug, AISHE code (`U-0456`), or UUID |

#### Request Example
```http
GET /api/v1/cf/colleges/U-0456 HTTP/1.1
Host: localhost:5001
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "data": {
    "college": {
      "id": "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
      "aisheCode": "U-0456",
      "slug": "indian-institute-of-technology-madras-chennai-tamil-nadu",
      "name": "Indian Institute of Technology Madras",
      "state": "tamil nadu",
      "district": "Chennai",
      "city": "Chennai",
      "pincode": "600036",
      "latitude": 12.9915,
      "longitude": 80.2337,
      "websiteUrl": "https://www.iitm.ac.in",
      "yearEstablished": 1959,
      "collegeType": "central_university",
      "management": "central_government",
      "institutionCategory": "university",
      "streams": ["engineering", "management", "humanities"],
      "latestNirfRank": 1,
      "latestNirfBand": null,
      "latestNirfYear": 2025,
      "isNirfRanked": true,
      "aicteApproved": null,
      "aicteApprovalYear": null,
      "dataCompletenessScore": 35,
      "rankings": [
        {
          "id": "r1",
          "value": "1",
          "year": 2025,
          "rankingBody": "NIRF",
          "category": "overall",
          "rank": 1,
          "rank_band": null,
          "score": 86.42,
          "source_name": "NIRF 2025 Official",
          "source_url": "https://www.nirfindia.org/2025/OverallRanking.html",
          "verified_status": "official_source"
        },
        {
          "id": "r2",
          "value": "1",
          "year": 2025,
          "rankingBody": "NIRF",
          "category": "engineering",
          "rank": 1,
          "rank_band": null,
          "score": 89.79,
          "source_name": "NIRF 2025 Official",
          "source_url": "https://www.nirfindia.org/2025/EngineeringRanking.html",
          "verified_status": "official_source"
        }
      ],
      "placements": [],
      "programs": [],
      "fees": [],
      "cutoffs": []
    }
  }
}
```

---

### 3.5 Side-by-Side Comparison

Compares 2 to 4 institutions across discipline rankings, placement records, and stream availability.

- **Route:** `GET /api/v1/cf/colleges/compare` or `POST /api/v1/cf/colleges/compare`
- **Rate Limit:** 30 requests/minute per IP

#### Parameters

- **GET:** `?ids=id1,id2,id3` (comma-separated, 2 to 4 unique IDs)
- **POST Body:** `{ "collegeIds": ["id1", "id2"] }` (2 to 4 unique IDs)

#### Request Example
```http
POST /api/v1/cf/colleges/compare HTTP/1.1
Host: localhost:5001
Content-Type: application/json

{
  "collegeIds": [
    "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
    "d2b3c4d5-e6f7-8901-b2c3-d4e5f6a7b8c9"
  ]
}
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "data": {
    "colleges": [
      {
        "id": "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
        "aisheCode": "U-0456",
        "slug": "indian-institute-of-technology-madras-chennai-tamil-nadu",
        "name": "Indian Institute of Technology Madras",
        "city": "Chennai",
        "state": "tamil nadu",
        "institutionCategory": "university",
        "latestNirfRank": 1,
        "streams": ["engineering", "management"]
      },
      {
        "id": "d2b3c4d5-e6f7-8901-b2c3-d4e5f6a7b8c9",
        "aisheCode": "U-0100",
        "slug": "indian-institute-of-technology-delhi-south-delhi",
        "name": "Indian Institute of Technology Delhi",
        "city": "New Delhi",
        "state": "delhi",
        "institutionCategory": "university",
        "latestNirfRank": 2,
        "streams": ["engineering", "management"]
      }
    ],
    "rankingsMatrix": {
      "engineering": {
        "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8": {
          "value": "1",
          "year": 2025,
          "category": "engineering",
          "rank": 1,
          "rank_band": null,
          "score": 89.79,
          "source_name": "NIRF 2025",
          "source_url": null,
          "verified_status": "official_source"
        },
        "d2b3c4d5-e6f7-8901-b2c3-d4e5f6a7b8c9": {
          "value": "2",
          "year": 2025,
          "category": "engineering",
          "rank": 2,
          "rank_band": null,
          "score": 88.16,
          "source_name": "NIRF 2025",
          "source_url": null,
          "verified_status": "official_source"
        }
      },
      "overall": {
        "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8": {
          "value": "1",
          "year": 2025,
          "category": "overall",
          "rank": 1,
          "rank_band": null,
          "score": 86.42,
          "source_name": "NIRF 2025",
          "source_url": null,
          "verified_status": "official_source"
        },
        "d2b3c4d5-e6f7-8901-b2c3-d4e5f6a7b8c9": {
          "value": "4",
          "year": 2025,
          "category": "overall",
          "rank": 4,
          "rank_band": null,
          "score": 81.25,
          "source_name": "NIRF 2025",
          "source_url": null,
          "verified_status": "official_source"
        }
      }
    },
    "placementsComparison": [],
    "metrics": {
      "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8": {
        "streamsCount": 2,
        "rankedDisciplinesCount": 6,
        "dataCompletenessScore": 35
      },
      "d2b3c4d5-e6f7-8901-b2c3-d4e5f6a7b8c9": {
        "streamsCount": 2,
        "rankedDisciplinesCount": 6,
        "dataCompletenessScore": 35
      }
    }
  }
}
```

---

## 4. Authenticated Student Shortlists

Requires `Authorization: Bearer <jwt_token>`.

### 4.1 List Bookmarked Colleges

- **Route:** `GET /api/v1/cf/shortlists`
- **Rate Limit:** 60 requests/minute

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "data": {
    "shortlists": [
      {
        "shortlistId": "s1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
        "note": "Top dream college for CSE",
        "savedAt": "2026-11-01T12:00:00.000Z",
        "collegeId": "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
        "aisheCode": "U-0456",
        "slug": "indian-institute-of-technology-madras-chennai-tamil-nadu",
        "name": "Indian Institute of Technology Madras",
        "city": "Chennai",
        "district": "Chennai",
        "state": "tamil nadu",
        "institutionCategory": "university",
        "latestNirfRank": 1,
        "latestNirfYear": 2025,
        "isNirfRanked": true,
        "dataCompletenessScore": 35
      }
    ]
  }
}
```

---

### 4.2 Save College to Shortlist (Idempotent)

- **Route:** `POST /api/v1/cf/shortlists/:collegeId`
- **Rate Limit:** 60 requests/minute

#### Request Body
```json
{
  "note": "Target college for B.Tech CSE"
}
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "message": "College bookmarked successfully",
  "data": {
    "bookmark": {
      "id": "s1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
      "userId": "u1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
      "collegeId": "c1a2b3c4-d5e6-7890-a1b2-c3d4e5f6a7b8",
      "note": "Target college for B.Tech CSE"
    }
  }
}
```

---

### 4.3 Remove College from Shortlist

- **Route:** `DELETE /api/v1/cf/shortlists/:collegeId`
- **Rate Limit:** 60 requests/minute

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "message": "College removed from shortlist"
}
```

---

## 5. Protected Admin Operations

Requires `Authorization: Bearer <jwt_token>` with role `super_admin`, `platform_admin`, or `content_manager`.  
Every write emits an audit record in `cf_change_log` and immediately invalidates the bounded facet options cache.

### 5.1 Create College

- **Route:** `POST /api/v1/cf/admin/colleges`
- **Rate Limit:** 60 requests/minute

#### Request Body Schema
```json
{
  "name": "Institute of Emerging Technologies",
  "state": "Punjab",
  "district": "Patiala",
  "city": "Patiala",
  "institution_category": "university",
  "college_type": "private",
  "management": "private",
  "year_established": 2024,
  "website_url": "https://iet-patiala.edu.in",
  "streams": ["engineering", "management"]
}
```

#### Response Example (`201 Created`)
```json
{
  "success": true,
  "message": "College created successfully",
  "data": {
    "college": {
      "id": "f5e4d3c2-b1a0-9876-5432-10fedcba9876",
      "aisheCode": null,
      "slug": "institute-of-emerging-technologies-patiala-punjab-a8b9c0d1",
      "name": "Institute of Emerging Technologies",
      "state": "punjab",
      "district": "Patiala",
      "institutionCategory": "university",
      "status": "active"
    }
  }
}
```

---

### 5.2 Update College

- **Route:** `PUT /api/v1/cf/admin/colleges/:id`
- **Constraint:** `aishe_code` is immutable and cannot be altered by update (returns `400`).

#### Request Body
```json
{
  "website_url": "https://new-portal.iet-patiala.edu.in",
  "management": "autonomous"
}
```

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "message": "College updated successfully",
  "data": {
    "college": {
      "id": "f5e4d3c2-b1a0-9876-5432-10fedcba9876",
      "aisheCode": null,
      "name": "Institute of Emerging Technologies",
      "slug": "institute-of-emerging-technologies-patiala-punjab-a8b9c0d1",
      "state": "punjab",
      "district": "Patiala",
      "status": "active"
    }
  }
}
```

---

### 5.3 Soft-Delete College

Sets institution `status = 'hidden'`, removing it from all public search, suggest, detail, and compare endpoints.

- **Route:** `DELETE /api/v1/cf/admin/colleges/:id`

#### Response Example (`200 OK`)
```json
{
  "success": true,
  "message": "College deactivated successfully"
}
```
