# College Finder — Predictor v2.1 Statistical Backtest & C6 Calibration Report

**Model Version:** `v2.1-calibrated-2026`  
**Variance Inflation Factor ($k_\sigma$):** `1.55` (tuned strictly on 2024 + 2025; 2026 kept strictly untouched)  
**Calibration Method:** 25-quantile Pool-Adjacent-Violators (PAV) monotonic piecewise-linear map fit exclusively on 2024 + 2025 out-of-sample holdouts  
**Date:** 2026-11-11  
**Dataset:** Official JoSAA Counselling Data (2022–2026); single-cycle exams (< 2 years, e.g., MCC NEET-UG 2026) are strictly refused automated percentage scoring.  

---

## 1. Executive Summary & 3-Year Pooled Result

| Metric | Holdout 2024 (Dev) | Holdout 2025 (Dev) | Holdout 2026 (Untouched) | **3-Year Pooled (2024–2026)** |
|--------|-------------------:|-------------------:|-------------------------:|------------------------------:|
| **Baseline 15% Rule Brier** | 0.1781 | 0.1726 | 0.1800 | **0.1769** |
| **Predictor BEFORE C6 Brier ($k=1.0$)** | 0.1882 (-5.71%) | 0.1669 (+3.32%) | 0.1620 (+9.99%) | **0.1716 (+3.00%)** |
| **Predictor AFTER C6 Brier ($k=1.55$ + PAV)** | **0.1827** (-2.57%) | **0.1594 (+7.67%)** | **0.1578 (+12.30%)** | **0.1659 (+6.24%)** |
| **80% Interval Coverage (BEFORE -> AFTER)** | 69.7% -> **82.5%** | 60.5% -> **77.6%** | 63.6% -> **81.2%** | 64.4% -> **80.4%** (nominal 80%) |
| **Expected Calibration Error (ECE: BEFORE -> AFTER)** | 6.77% -> **2.10%** | 7.88% -> **1.80%** | 7.03% -> **3.72%** | — |

- **3-Year Headline Result:** Across **3,10,035** holdout probe evaluations (**28,185** institution-program series, 2024–2026), calibrated Predictor v2.1 achieves a pooled Brier score of **0.1659** vs Baseline **0.1769** (**+6.24%** 3-year improvement; up from +3.00% uncalibrated) and raises empirical 80%-interval coverage from **64.4%** to **80.4%** (vs nominal 80.0%).

---

## 2. Calibrated Reach / Target / Safe Band Thresholds (Empirical Admit Rates)

Thresholds were selected directly from the calibrated reliability distribution across 2024–2025 development holdouts and validated on untouched 2026:

| Bucket | Calibrated Threshold | UI Sub-Bands | 3-Year Probes ($N$) | Mean Predicted $P$ | **Observed Admit Rate** |
|--------|----------------------|--------------|--------------------:|-------------------:|------------------------:|
| **Safe** | `P >= 60% (Very Likely + Likely)` | Very Likely (>=85%), Likely (60–84%) | 1,36,545 | 80.8% | **81.7%** |
| **Target** | `35% <= P < 60% (Borderline)` | Borderline (35–59%) | 57,791 | 47.1% | **49.5%** |
| **Reach** | `P < 35% (Unlikely + Long Shot)` | Unlikely (15–34%), Long Shot (<15%) | 1,15,699 | 20.5% | **21.4%** |

---

## 3. All Three Holdout Years — Before vs After C6 Calibration Decile Tables

### Year 2024 (Tuning Set) — 8,569 series, 94,259 probes
- **BEFORE C6:** Brier **0.1882** (Base 0.1781, -5.71%) | 80% Coverage: **69.7%** | ECE: **6.77%**
- **AFTER  C6:** Brier **0.1827** (Base 0.1781, -2.57%) | 80% Coverage: **82.5%** | ECE: **2.10%**

#### 2024 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 12,082 | 4.7% | 20.0% | **15.3%** |
| **10%–20%** | 8,259 | 14.7% | 24.3% | **9.6%** |
| **20%–30%** | 7,626 | 25.0% | 27.4% | **2.4%** |
| **30%–40%** | 7,573 | 34.9% | 32.2% | **2.8%** |
| **40%–50%** | 7,230 | 45.0% | 40.6% | **4.4%** |
| **50%–60%** | 6,968 | 55.0% | 50.9% | **4.2%** |
| **60%–70%** | 7,281 | 65.1% | 62.2% | **2.9%** |
| **70%–80%** | 8,119 | 75.1% | 71.0% | **4.1%** |
| **80%–90%** | 10,354 | 85.2% | 79.2% | **6.0%** |
| **90%–100%** | 18,767 | 96.2% | 87.9% | **8.3%** |

#### 2024 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 489 | 8.4% | 35.6% | **27.1%** |
| **10%–20%** | 10,948 | 16.5% | 19.1% | **2.5%** |
| **20%–30%** | 14,556 | 25.0% | 25.5% | **0.5%** |
| **30%–40%** | 12,369 | 34.5% | 32.5% | **1.9%** |
| **40%–50%** | 7,275 | 45.1% | 44.9% | **0.3%** |
| **50%–60%** | 8,346 | 54.8% | 56.6% | **1.8%** |
| **60%–70%** | 9,204 | 65.0% | 68.5% | **3.5%** |
| **70%–80%** | 13,605 | 75.1% | 78.6% | **3.6%** |
| **80%–90%** | 12,646 | 84.5% | 86.7% | **2.2%** |
| **90%–100%** | 4,821 | 92.6% | 92.7% | **0.1%** |

### Year 2025 (Tuning Set) — 9,439 series, 1,03,829 probes
- **BEFORE C6:** Brier **0.1669** (Base 0.1726, +3.32%) | 80% Coverage: **60.5%** | ECE: **7.88%**
- **AFTER  C6:** Brier **0.1594** (Base 0.1726, +7.67%) | 80% Coverage: **77.6%** | ECE: **1.80%**

#### 2025 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 21,424 | 2.7% | 10.4% | **7.8%** |
| **10%–20%** | 7,722 | 14.7% | 22.2% | **7.5%** |
| **20%–30%** | 6,613 | 25.0% | 29.7% | **4.7%** |
| **30%–40%** | 6,001 | 35.0% | 35.7% | **0.7%** |
| **40%–50%** | 6,005 | 45.0% | 41.9% | **3.1%** |
| **50%–60%** | 5,844 | 55.0% | 50.6% | **4.4%** |
| **60%–70%** | 6,216 | 65.1% | 56.4% | **8.7%** |
| **70%–80%** | 6,767 | 75.0% | 62.8% | **12.2%** |
| **80%–90%** | 8,182 | 85.3% | 70.6% | **14.7%** |
| **90%–100%** | 29,055 | 97.7% | 88.8% | **8.9%** |

#### 2025 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 8,391 | 6.9% | 4.8% | **2.1%** |
| **10%–20%** | 12,369 | 15.8% | 13.7% | **2.0%** |
| **20%–30%** | 13,334 | 24.9% | 24.6% | **0.3%** |
| **30%–40%** | 10,037 | 34.5% | 35.9% | **1.4%** |
| **40%–50%** | 6,049 | 45.2% | 46.3% | **1.1%** |
| **50%–60%** | 7,000 | 54.8% | 52.7% | **2.1%** |
| **60%–70%** | 7,978 | 65.0% | 60.3% | **4.7%** |
| **70%–80%** | 10,759 | 75.2% | 71.2% | **4.0%** |
| **80%–90%** | 12,081 | 84.8% | 83.0% | **1.8%** |
| **90%–100%** | 15,831 | 94.3% | 94.2% | **0.1%** |

### Year 2026 (Evaluation Holdout — Strictly Untouched During Tuning) — 10,177 series, 1,11,947 probes
- **BEFORE C6:** Brier **0.1620** (Base 0.1800, +9.99%) | 80% Coverage: **63.6%** | ECE: **7.03%**
- **AFTER  C6:** Brier **0.1578** (Base 0.1800, +12.30%) | 80% Coverage: **81.2%** | ECE: **3.72%**

#### 2026 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 23,057 | 2.7% | 11.2% | **8.5%** |
| **10%–20%** | 8,262 | 14.8% | 27.9% | **13.1%** |
| **20%–30%** | 7,166 | 24.9% | 36.8% | **12.0%** |
| **30%–40%** | 6,608 | 34.9% | 43.3% | **8.4%** |
| **40%–50%** | 6,534 | 45.0% | 50.7% | **5.7%** |
| **50%–60%** | 6,557 | 55.0% | 55.9% | **0.9%** |
| **60%–70%** | 7,106 | 65.0% | 63.0% | **2.0%** |
| **70%–80%** | 7,819 | 75.1% | 69.6% | **5.5%** |
| **80%–90%** | 9,094 | 85.3% | 77.3% | **8.0%** |
| **90%–100%** | 29,744 | 97.6% | 91.9% | **5.7%** |

#### 2026 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 8,922 | 6.8% | 4.2% | **2.6%** |
| **10%–20%** | 13,422 | 15.9% | 15.4% | **0.5%** |
| **20%–30%** | 14,357 | 24.9% | 30.4% | **5.5%** |
| **30%–40%** | 10,985 | 34.5% | 44.0% | **9.5%** |
| **40%–50%** | 6,690 | 45.2% | 52.9% | **7.7%** |
| **50%–60%** | 7,951 | 54.9% | 59.9% | **5.0%** |
| **60%–70%** | 8,872 | 65.0% | 67.3% | **2.3%** |
| **70%–80%** | 12,230 | 75.1% | 76.9% | **1.9%** |
| **80%–90%** | 13,024 | 84.7% | 87.9% | **3.2%** |
| **90%–100%** | 15,494 | 94.3% | 96.0% | **1.7%** |

---

## 4. Safety & Refusal Policy for Single-Cycle Exams (< 2 Years, e.g. NEET-UG)

Series and exams with $< 2$ distinct historical counselling cycles (including all 1,270 allotment-derived MCC `NEET-UG` 2026 rows) are flagged `insufficient_data`. The predictor API returns `status: "insufficient_data", refused: true` with **zero probabilities, zero percentages, and zero Safe/Target/Reach buckets**.
