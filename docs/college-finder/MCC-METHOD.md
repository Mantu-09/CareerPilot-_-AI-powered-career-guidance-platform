# College Finder — MCC NEET UG Counselling Derivation Methodology (MCC-METHOD.md)

**Version:** 1.0  
**Updated:** 2026-11-08  
**Authority:** Medical Counselling Committee (MCC), Directorate General of Health Services (DGHS), MoHFW  
**Scope:** NEET UG All India Quota (AIQ), Central Universities, Deemed Universities, AIIMS, JIPMER, ESIC, B.Sc. Nursing, AFMC

---

## 1. Executive Summary & Core Principle

Unlike JoSAA (Engineering), which officially publishes Opening Rank (OR) and Closing Rank (CR) summary tables per institute and branch, **the Medical Counselling Committee (MCC) does not publish opening and closing rank tables**.

MCC publishes candidate-level **Seat Allotment Result PDFs** for each round. Therefore:
- All opening ranks, closing ranks, and seat allocations in College Finder are **strictly derived** from published allotment lists.
- Every cutoff row derived from MCC data **must** carry:
  - `method = 'derived_from_allotment'`
  - `cutoff_method = 'derived_from_allotment'`
  - `confidence = 1.0` (for the exact mathematical calculation on published allotments)
  - `verified_status = 'unverified'`
- In user-facing UI and AI responses, values must be explicitly labelled:
  > **"Estimated from MCC candidate seat allotment data (not an official published cutoff table)."**

---

## 2. Derivation Formula & Grouping Natural Key

For every unique combination of:
$$\text{Natural Key} = (\text{Year}, \text{Round}, \text{Institute}, \text{Course}, \text{Quota}, \text{Allotted Category})$$

We compute:
1. **Opening Rank**:
   $$\text{Opening Rank} = \min_{i \in \text{Allotments}} (\text{Candidate AIR}_i)$$
2. **Closing Rank**:
   $$\text{Closing Rank} = \max_{i \in \text{Allotments}} (\text{Candidate AIR}_i)$$
3. **Seats Allotted**:
   $$\text{Seats Allotted} = \text{Count}(\text{Allotments for Natural Key})$$

### Rank Column and Rank Basis
- **Source Column Heading**: `"Rank"` in official MCC Allotment PDFs.
- **Rank Kind**: `'NEET-UG'` (All India Overall Rank awarded by National Testing Agency - NTA).
- **Rank Basis**: `'common_rank'`.
  > **Crucial Difference from Engineering (JoSAA)**: In JoSAA, reserved category seats (EWS, OBC, SC, ST) list category ranks (e.g., Category Rank 120). In MCC NEET UG, **every rank published is the candidate's All India Rank (AIR)**. Therefore, all MCC NEET cutoffs are evaluated against candidate All India Rank (`rank_basis = 'common_rank'`).

---

## 3. Handling Revisions, Upgrades & Superseded Lists

MCC frequently issues multiple lists for a single round:
1. **Provisional Result**: Initial allotment published for grievance filing.
2. **Revised Provisional Result**: Corrected allotment following candidate grievances or court orders.
3. **Final Allotment Result**: Official list authorized for physical reporting and admission.

### Idempotency & Provenance Preservation
- Earlier lists are **NEVER deleted from the database**.
- When a revised or final allotment list is ingested:
  - The new import run records the newer file with its distinct SHA-256 hash.
  - Previous cutoff rows for that round are marked with `superseded_by = [new_import_run_id]`.
  - The UI and queries filter on `WHERE superseded_by IS NULL` to show only the active allotment derivation.
  - This guarantees full auditability and temporal reproducibility.

---

## 4. Known Boundaries & Inherent Limitations

1. **Not an Official Last-Rank Cutoff**:
   - The closing rank is the lowest rank candidate *allotted* a seat in that specific round.
   - It does not account for candidates who chose **not to report** or surrendered their seat.
2. **Vacant Seats Unknown from Allotment PDFs**:
   - An allotment PDF only lists allotted seats; it does not indicate total seat capacity or un-allotted/vacant seats (vacancies are published in separate seat matrix PDFs).
3. **State Domicile & Internal Quotas**:
   - Institutional quotas (e.g. DU internal quota, IPU quota, AMU internal quota, Puducherry domicile in JIPMER) apply only to eligible domicile or institutional candidates. They cannot be used as general All India benchmarks.
