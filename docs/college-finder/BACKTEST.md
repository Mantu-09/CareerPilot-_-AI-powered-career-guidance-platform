# College Finder — Predictor v2.1 Statistical Backtest & C6 Calibration Report

**Model Version:** `v2.1-calibrated-2026`  
**Variance Inflation Factor ($k_\sigma$):** `1.55` (production parameters fitted strictly on 2024 + 2025; 2026 kept strictly untouched)  
**Calibration Method:** 25-quantile Pool-Adjacent-Violators (PAV) monotonic piecewise-linear map fit exclusively on 2024 + 2025 out-of-sample holdouts  
**Date:** 2026-11-11  
**Dataset:** Official JoSAA Counselling Data (2022–2026); all single-cycle or sample-only exams (including NEET-UG, KEA-NEET, MAHA-NEET, TNDME-NEET, CLAT, AILET, CUET, KCET, MHT-CET, TNEA, WBJEE, UPTAC) and $< 2$-cycle series (7,096 rows) are strictly refused automated percentages.  

---

## 1. Honest Out-of-Sample Evaluation (LOYO, Walk-Forward & Untouched 2026)

> **Important methodological note:** For the production model (`v2.1-calibrated-2026`, calibrated on 2024 + 2025), **2024 and 2025 "AFTER" metrics are in-sample for calibration**; only **2026 (`+12.29%`, Brier `0.1578` vs Baseline `0.1800`, 80% coverage `81.2%`) is a clean out-of-sample evaluation** of the shipped production weights. Across all three evaluation years, the model **beats the 15% baseline in 2 of 3 years** (2025 and 2026) and **trails the baseline in 2024 under every protocol** (`-3.37%` LOYO OOS, `-5.72%` uncalibrated, `-2.58%` in-sample calibration). Across strict **Leave-One-Year-Out (LOYO)** cross-validation, out-of-sample 3-year Brier improvement is **+5.71%** (`0.1668` vs Baseline `0.1769`, 80% coverage `79.9%`).

### A. Strictly Out-of-Sample Leave-One-Year-Out (LOYO) & Walk-Forward Results

| Evaluation Protocol | Tuning Set | Held-Out Test Year | Tuned $k_\sigma$ | Model Brier | Baseline Brier | Brier Delta | 80% Coverage |
|---------------------|------------|-------------------:|------------------:|------------:|---------------:|------------:|-------------:|
| **LOYO Fold (2024)** | 2025+2026 | 2024 (OOS) | 1.575 | 0.1841 | 0.1781 | **-3.37%** | 83.0% |
| **LOYO Fold (2025)** | 2024+2026 | 2025 (OOS) | 1.475 | 0.1606 | 0.1726 | **+6.96%** | 75.6% |
| **LOYO Fold (2026)** | 2024+2025 | 2026 (OOS) | 1.550 | 0.1578 | 0.1800 | **+12.29%** | 81.2% |
| **LOYO 3-Yr Out-of-Sample Pooled** | Out-of-fold 2024–2026 | 2024–2026 (OOS) | — | **0.1668** | **0.1769** | **+5.71%** | **79.9%** |
| **Walk-Forward (2024 -> 2025)** | 2024 | 2025 (Causal OOS) | 1.400 | 0.1630 | 0.1726 | **+5.57%** | 73.9% |
| **Walk-Forward (2024+2025 -> 2026)** | 2024+2025 | 2026 (Causal OOS) | 1.550 | 0.1578 | 0.1800 | **+12.29%** | 81.2% |

### B. Production Model (`v2.1-calibrated-2026`) Per-Year Comparison (BEFORE vs AFTER C6)

| Metric | 2024 (AFTER = In-Sample Cal) | 2025 (AFTER = In-Sample Cal) | **2026 (Clean Out-of-Sample)** |
|--------|-----------------------------:|-----------------------------:|-------------------------------:|
| **Baseline 15% Rule Brier** | 0.1781 | 0.1726 | **0.1800** |
| **BEFORE C6 Brier ($k=1.0$)** | 0.1883 (-5.72%) | 0.1669 (+3.31%) | 0.1620 (+9.99%) |
| **AFTER C6 Brier ($k=1.55$ + PAV)** | 0.1827 (-2.58%) [in-sample cal] | 0.1594 (+7.67%) [in-sample cal] | **0.1578 (+12.29%)** |
| **80% Interval Coverage (BEFORE -> AFTER)** | 69.7% -> **82.5%** | 60.5% -> **77.6%** | 63.6% -> **81.2%** |
| **Expected Calibration Error (BEFORE -> AFTER)** | 6.78% -> 2.11% | 7.89% -> 1.80% | 7.03% -> **3.72%** |

---

## 2. Calibrated Reach / Target / Likely / Safe Thresholds (Empirical Admit Rates)

Marginal `[85%, 90%)` achieves **88.0%** observed admission on 2024–2025 development data (**88.8%** 3-year; **90.3%** clean 2026 OOS), while `[80%, 85%)` drops to **82.5%** Dev / **83.7%** 3-year. Accordingly, **Safe** starts at **`>= 85%`** (**92.9%** overall observed admit rate; **94.5%** clean 2026 OOS) — and the **`60%–84%`** group is separated as **Likely** (**74.6%** overall observed admit rate; **76.2%** clean 2026 OOS) rather than labeled "Safe":

| Tier | Calibrated Probability Range | Frequency Framing in UI | 3-Year Probes ($N$) | Mean Predicted $P$ | **Observed Admit Rate** |
|------|------------------------------|-------------------------|--------------------:|-------------------:|------------------------:|
| **Safe** | `P >= 85% (about 9 in 10 admitted; >= 85% marginal [85-90%) = 88.8%)` | About 9 in 10 similar past cases were admitted | 52,842 | 92.0% | **92.9%** |
| **Likely** | `60% <= P < 85% (about 7-8 in 10 admitted)` | About 7–8 in 10 similar past cases were admitted | 83,495 | 73.8% | **74.6%** |
| **Target** | `35% <= P < 60% (Borderline — about 5 in 10 admitted)` | About 5 in 10 similar past cases were admitted | 57,840 | 47.1% | **49.5%** |
| **Reach** | `P < 35% (Unlikely + Long Shot — about 2 in 10 admitted)` | About 2 in 10 similar past cases were admitted (Unlikely 26.1%, Long Shot 8.1%) | 1,15,572 | 20.5% | **21.4%** |

---

## 3. All Three Evaluation Years — Before vs After C6 Calibration Decile Tables

### Year 2024 (AFTER = In-Sample Calibration (see LOYO table above for clean out-of-sample test)) — 8,564 series, 94,204 probes
- **BEFORE C6:** Brier **0.1883** (Base 0.1781, -5.72%) | 80% Coverage: **69.7%** | ECE: **6.78%**
- **AFTER  C6:** Brier **0.1827** (Base 0.1781, -2.58%) | 80% Coverage: **82.5%** | ECE: **2.11%**

#### 2024 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 12,079 | 4.7% | 20.0% | **15.3%** |
| **10%–20%** | 8,250 | 14.7% | 24.4% | **9.6%** |
| **20%–30%** | 7,626 | 25.0% | 27.4% | **2.4%** |
| **30%–40%** | 7,563 | 34.9% | 32.2% | **2.7%** |
| **40%–50%** | 7,225 | 45.0% | 40.6% | **4.4%** |
| **50%–60%** | 6,965 | 55.0% | 50.9% | **4.2%** |
| **60%–70%** | 7,276 | 65.1% | 62.1% | **2.9%** |
| **70%–80%** | 8,113 | 75.1% | 71.0% | **4.1%** |
| **80%–90%** | 10,346 | 85.2% | 79.2% | **6.1%** |
| **90%–100%** | 18,761 | 96.2% | 87.8% | **8.3%** |

#### 2024 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 489 | 8.5% | 35.6% | **27.1%** |
| **10%–20%** | 10,950 | 16.5% | 19.1% | **2.5%** |
| **20%–30%** | 14,569 | 25.0% | 25.5% | **0.5%** |
| **30%–40%** | 12,353 | 34.5% | 32.6% | **1.9%** |
| **40%–50%** | 7,268 | 45.2% | 44.8% | **0.3%** |
| **50%–60%** | 8,350 | 54.8% | 56.6% | **1.9%** |
| **60%–70%** | 9,193 | 65.0% | 68.5% | **3.5%** |
| **70%–80%** | 13,586 | 75.1% | 78.6% | **3.6%** |
| **80%–90%** | 12,615 | 84.5% | 86.7% | **2.2%** |
| **90%–100%** | 4,831 | 92.6% | 92.7% | **0.1%** |

### Year 2025 (AFTER = In-Sample Calibration (see LOYO table above for clean out-of-sample test)) — 9,429 series, 1,03,719 probes
- **BEFORE C6:** Brier **0.1669** (Base 0.1726, +3.31%) | 80% Coverage: **60.5%** | ECE: **7.89%**
- **AFTER  C6:** Brier **0.1594** (Base 0.1726, +7.67%) | 80% Coverage: **77.6%** | ECE: **1.80%**

#### 2025 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 21,404 | 2.7% | 10.4% | **7.8%** |
| **10%–20%** | 7,714 | 14.7% | 22.2% | **7.5%** |
| **20%–30%** | 6,605 | 25.0% | 29.7% | **4.7%** |
| **30%–40%** | 5,992 | 35.0% | 35.7% | **0.7%** |
| **40%–50%** | 5,998 | 45.0% | 41.9% | **3.1%** |
| **50%–60%** | 5,838 | 55.0% | 50.6% | **4.4%** |
| **60%–70%** | 6,203 | 65.1% | 56.3% | **8.7%** |
| **70%–80%** | 6,760 | 75.0% | 62.8% | **12.2%** |
| **80%–90%** | 8,171 | 85.3% | 70.6% | **14.7%** |
| **90%–100%** | 29,034 | 97.7% | 88.8% | **8.9%** |

#### 2025 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 8,381 | 6.9% | 4.8% | **2.1%** |
| **10%–20%** | 12,365 | 15.8% | 13.7% | **2.1%** |
| **20%–30%** | 13,335 | 24.9% | 24.6% | **0.3%** |
| **30%–40%** | 10,015 | 34.5% | 35.9% | **1.4%** |
| **40%–50%** | 6,047 | 45.2% | 46.3% | **1.1%** |
| **50%–60%** | 7,004 | 54.8% | 52.7% | **2.1%** |
| **60%–70%** | 7,948 | 65.0% | 60.2% | **4.8%** |
| **70%–80%** | 10,745 | 75.2% | 71.2% | **4.0%** |
| **80%–90%** | 12,046 | 84.8% | 83.0% | **1.8%** |
| **90%–100%** | 15,833 | 94.3% | 94.2% | **0.1%** |

### Year 2026 (Clean Out-of-Sample Evaluation Holdout) — 10,166 series, 1,11,826 probes
- **BEFORE C6:** Brier **0.1620** (Base 0.1800, +9.99%) | 80% Coverage: **63.6%** | ECE: **7.03%**
- **AFTER  C6:** Brier **0.1578** (Base 0.1800, +12.29%) | 80% Coverage: **81.2%** | ECE: **3.72%**

#### 2026 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 23,022 | 2.7% | 11.2% | **8.5%** |
| **10%–20%** | 8,252 | 14.8% | 27.8% | **13.1%** |
| **20%–30%** | 7,160 | 24.9% | 36.8% | **12.0%** |
| **30%–40%** | 6,603 | 34.9% | 43.2% | **8.3%** |
| **40%–50%** | 6,529 | 45.0% | 50.7% | **5.7%** |
| **50%–60%** | 6,551 | 55.0% | 55.9% | **0.9%** |
| **60%–70%** | 7,096 | 65.0% | 63.0% | **2.0%** |
| **70%–80%** | 7,819 | 75.1% | 69.6% | **5.5%** |
| **80%–90%** | 9,082 | 85.3% | 77.3% | **8.0%** |
| **90%–100%** | 29,712 | 97.6% | 91.9% | **5.7%** |

#### 2026 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 8,902 | 6.8% | 4.2% | **2.6%** |
| **10%–20%** | 13,411 | 15.9% | 15.4% | **0.5%** |
| **20%–30%** | 14,352 | 24.9% | 30.4% | **5.5%** |
| **30%–40%** | 10,976 | 34.5% | 44.0% | **9.4%** |
| **40%–50%** | 6,686 | 45.3% | 52.9% | **7.7%** |
| **50%–60%** | 7,959 | 54.8% | 59.8% | **5.0%** |
| **60%–70%** | 8,851 | 65.0% | 67.3% | **2.3%** |
| **70%–80%** | 12,219 | 75.0% | 76.9% | **1.9%** |
| **80%–90%** | 12,981 | 84.7% | 87.9% | **3.2%** |
| **90%–100%** | 15,489 | 94.3% | 96.0% | **1.7%** |

---

## 4. Safety & Refusal Policy (Incomplete Exams & Insufficient Series)

Every exam without multi-year full national coverage (including `NEET-UG`, `KEA-NEET`, `MAHA-NEET`, `TNDME-NEET`, `CLAT`, `AILET`, `CUET`, `KCET`, `MHT-CET`, `TNEA`, `WBJEE`, and `UPTAC`) and every $< 2$-cycle series (7,096 `insufficient_data` rows in `cf_cutoff_model_params`) returns `status: "insufficient_data", refused: true` with **zero probabilities, zero percentages, and zero Safe/Likely/Target/Reach buckets**. In addition, runtime service calls verify DB `cf_cutoff_model_params` metadata against compiled model constants (`model_version`, `variance_inflation_factor`, `calibration_checksum`) and refuse to serve odds (HTTP 503 `model_version_mismatch`) on any mismatch.
