# College Finder — Predictor v2.1 Statistical Backtest & C6 Calibration Report

**Model Version:** `v2.1-calibrated-2026`  
**Variance Inflation Factor ($k_\sigma$):** `1.55` (production parameters fitted strictly on 2024 + 2025; 2026 kept strictly untouched)  
**Calibration Method:** 25-quantile Pool-Adjacent-Violators (PAV) monotonic piecewise-linear map fit exclusively on 2024 + 2025 out-of-sample holdouts  
**Date:** 2026-11-12  
**Dataset:** Official JoSAA Counselling Data (2022–2026); all single-cycle or sample-only exams (including NEET-UG, KEA-NEET, MAHA-NEET, TNDME-NEET, CLAT, AILET, CUET, KCET, MHT-CET, TNEA, WBJEE, UPTAC) and $< 2$-cycle series (7,183 rows) are strictly refused automated percentages.  

---

## 1. Honest Out-of-Sample Evaluation (LOYO, Walk-Forward & Untouched 2026)

> **Important methodological note:** For the production model (`v2.1-calibrated-2026`, calibrated on 2024 + 2025), **2024 and 2025 "AFTER" metrics are in-sample for calibration**; only **2026 (`+12.47%`, Brier `0.1574` vs Baseline `0.1798`, 80% coverage `81.3%`) is a clean out-of-sample evaluation** of the shipped production weights. Across all three evaluation years, the model **beats the 15% baseline in 2 of 3 years** (2025 and 2026) and **trails the baseline in 2024 under every protocol** (`-3.19%` LOYO OOS, `-5.43%` uncalibrated, `-2.39%` in-sample calibration). Across strict **Leave-One-Year-Out (LOYO)** cross-validation, out-of-sample 3-year Brier improvement is **+5.88%** (`0.1664` vs Baseline `0.1768`, 80% coverage `79.9%`).

### A. Strictly Out-of-Sample Leave-One-Year-Out (LOYO) & Walk-Forward Results

| Evaluation Protocol | Tuning Set | Held-Out Test Year | Tuned $k_\sigma$ | Model Brier | Baseline Brier | Brier Delta | 80% Coverage |
|---------------------|------------|-------------------:|------------------:|------------:|---------------:|------------:|-------------:|
| **LOYO Fold (2024)** | 2025+2026 | 2024 (OOS) | 1.575 | 0.1838 | 0.1781 | **-3.19%** | 83.1% |
| **LOYO Fold (2025)** | 2024+2026 | 2025 (OOS) | 1.450 | 0.1603 | 0.1723 | **+6.96%** | 75.3% |
| **LOYO Fold (2026)** | 2024+2025 | 2026 (OOS) | 1.550 | 0.1574 | 0.1798 | **+12.47%** | 81.3% |
| **LOYO 3-Yr Out-of-Sample Pooled** | Out-of-fold 2024–2026 | 2024–2026 (OOS) | — | **0.1664** | **0.1768** | **+5.88%** | **79.9%** |
| **Walk-Forward (2024 -> 2025)** | 2024 | 2025 (Causal OOS) | 1.400 | 0.1628 | 0.1723 | **+5.54%** | 74.1% |
| **Walk-Forward (2024+2025 -> 2026)** | 2024+2025 | 2026 (Causal OOS) | 1.550 | 0.1574 | 0.1798 | **+12.47%** | 81.3% |

### B. Production Model (`v2.1-calibrated-2026`) Per-Year Comparison (BEFORE vs AFTER C6)

| Metric | 2024 (AFTER = In-Sample Cal) | 2025 (AFTER = In-Sample Cal) | **2026 (Clean Out-of-Sample)** |
|--------|-----------------------------:|-----------------------------:|-------------------------------:|
| **Baseline 15% Rule Brier** | 0.1781 | 0.1723 | **0.1798** |
| **BEFORE C6 Brier ($k=1.0$)** | 0.1878 (-5.43%) | 0.1664 (+3.43%) | 0.1615 (+10.19%) |
| **AFTER C6 Brier ($k=1.55$ + PAV)** | 0.1824 (-2.39%) [in-sample cal] | 0.1590 (+7.70%) [in-sample cal] | **0.1574 (+12.47%)** |
| **80% Interval Coverage (BEFORE -> AFTER)** | 69.9% -> **82.6%** | 60.7% -> **77.8%** | 63.7% -> **81.3%** |
| **Expected Calibration Error (BEFORE -> AFTER)** | 6.62% -> 2.10% | 7.79% -> 1.84% | 7.00% -> **3.73%** |

---

## 2. Calibrated Reach / Target / Likely / Safe Thresholds (Empirical Admit Rates)

Marginal `[85%, 90%)` achieves **88.0%** observed admission on 2024–2025 development data (**88.8%** 3-year; **90.3%** clean 2026 OOS), while `[80%, 85%)` drops to **82.5%** Dev / **83.7%** 3-year. Accordingly, **Safe** starts at **`>= 85%`** (**92.9%** overall observed admit rate; **94.5%** clean 2026 OOS) — and the **`60%–84%`** group is separated as **Likely** (**74.6%** overall observed admit rate; **76.2%** clean 2026 OOS) rather than labeled "Safe":

| Tier | Calibrated Probability Range | Frequency Framing in UI | 3-Year Probes ($N$) | Mean Predicted $P$ | **Observed Admit Rate** |
|------|------------------------------|-------------------------|--------------------:|-------------------:|------------------------:|
| **Safe** | `P >= 85% (about 9 in 10 admitted; >= 85% marginal [85-90%) = 88.8%)` | About 9 in 10 similar past cases were admitted | 53,868 | 92.0% | **92.9%** |
| **Likely** | `60% <= P < 85% (about 7-8 in 10 admitted)` | About 7–8 in 10 similar past cases were admitted | 84,780 | 73.8% | **74.7%** |
| **Target** | `35% <= P < 60% (Borderline — about 5 in 10 admitted)` | About 5 in 10 similar past cases were admitted | 58,263 | 47.1% | **49.4%** |
| **Reach** | `P < 35% (Unlikely + Long Shot — about 2 in 10 admitted)` | About 2 in 10 similar past cases were admitted (Unlikely 26.1%, Long Shot 8.1%) | 1,16,468 | 20.4% | **21.3%** |

---

## 3. All Three Evaluation Years — Before vs After C6 Calibration Decile Tables

### Year 2024 (AFTER = In-Sample Calibration (see LOYO table above for clean out-of-sample test)) — 8,648 series, 95,128 probes
- **BEFORE C6:** Brier **0.1878** (Base 0.1781, -5.43%) | 80% Coverage: **69.9%** | ECE: **6.62%**
- **AFTER  C6:** Brier **0.1824** (Base 0.1781, -2.39%) | 80% Coverage: **82.6%** | ECE: **2.10%**

#### 2024 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 12,109 | 4.7% | 20.0% | **15.4%** |
| **10%–20%** | 8,356 | 14.7% | 24.2% | **9.5%** |
| **20%–30%** | 7,698 | 25.0% | 27.5% | **2.5%** |
| **30%–40%** | 7,662 | 34.9% | 32.3% | **2.7%** |
| **40%–50%** | 7,316 | 45.0% | 40.8% | **4.2%** |
| **50%–60%** | 7,058 | 55.0% | 51.2% | **3.8%** |
| **60%–70%** | 7,373 | 65.1% | 62.5% | **2.6%** |
| **70%–80%** | 8,214 | 75.1% | 71.3% | **3.8%** |
| **80%–90%** | 10,473 | 85.2% | 79.4% | **5.8%** |
| **90%–100%** | 18,869 | 96.2% | 87.9% | **8.3%** |

#### 2024 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 500 | 8.4% | 36.2% | **27.8%** |
| **10%–20%** | 11,191 | 16.5% | 19.1% | **2.5%** |
| **20%–30%** | 14,326 | 24.9% | 25.4% | **0.5%** |
| **30%–40%** | 12,667 | 34.5% | 32.6% | **1.9%** |
| **40%–50%** | 7,174 | 45.1% | 45.0% | **0.1%** |
| **50%–60%** | 8,439 | 54.9% | 56.5% | **1.6%** |
| **60%–70%** | 9,312 | 65.0% | 68.6% | **3.6%** |
| **70%–80%** | 13,956 | 75.2% | 78.8% | **3.6%** |
| **80%–90%** | 12,693 | 84.6% | 86.8% | **2.2%** |
| **90%–100%** | 4,870 | 92.6% | 92.7% | **0.1%** |

### Year 2025 (AFTER = In-Sample Calibration (see LOYO table above for clean out-of-sample test)) — 9,543 series, 1,04,973 probes
- **BEFORE C6:** Brier **0.1664** (Base 0.1723, +3.43%) | 80% Coverage: **60.7%** | ECE: **7.79%**
- **AFTER  C6:** Brier **0.1590** (Base 0.1723, +7.70%) | 80% Coverage: **77.8%** | ECE: **1.84%**

#### 2025 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 21,633 | 2.7% | 10.4% | **7.7%** |
| **10%–20%** | 7,812 | 14.7% | 22.1% | **7.3%** |
| **20%–30%** | 6,686 | 25.0% | 29.6% | **4.7%** |
| **30%–40%** | 6,071 | 35.0% | 35.7% | **0.8%** |
| **40%–50%** | 6,068 | 45.0% | 42.0% | **3.0%** |
| **50%–60%** | 5,910 | 55.0% | 50.7% | **4.3%** |
| **60%–70%** | 6,279 | 65.1% | 56.6% | **8.4%** |
| **70%–80%** | 6,840 | 75.0% | 62.9% | **12.1%** |
| **80%–90%** | 8,283 | 85.3% | 70.7% | **14.6%** |
| **90%–100%** | 29,391 | 97.7% | 88.9% | **8.8%** |

#### 2025 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 8,517 | 6.8% | 4.7% | **2.1%** |
| **10%–20%** | 12,672 | 15.8% | 13.9% | **2.0%** |
| **20%–30%** | 13,139 | 24.8% | 24.4% | **0.5%** |
| **30%–40%** | 10,273 | 34.5% | 35.9% | **1.3%** |
| **40%–50%** | 5,966 | 45.2% | 46.4% | **1.3%** |
| **50%–60%** | 7,040 | 54.9% | 52.7% | **2.1%** |
| **60%–70%** | 8,115 | 65.0% | 60.1% | **4.9%** |
| **70%–80%** | 11,002 | 75.3% | 71.3% | **4.0%** |
| **80%–90%** | 12,165 | 84.8% | 83.0% | **1.8%** |
| **90%–100%** | 16,084 | 94.4% | 94.3% | **0.1%** |

### Year 2026 (Clean Out-of-Sample Evaluation Holdout) — 10,298 series, 1,13,278 probes
- **BEFORE C6:** Brier **0.1615** (Base 0.1798, +10.19%) | 80% Coverage: **63.7%** | ECE: **7.00%**
- **AFTER  C6:** Brier **0.1574** (Base 0.1798, +12.47%) | 80% Coverage: **81.3%** | ECE: **3.73%**

#### 2026 Deciles — BEFORE C6 ($k=1.0$, Uncalibrated)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 23,325 | 2.7% | 11.2% | **8.5%** |
| **10%–20%** | 8,370 | 14.8% | 27.9% | **13.1%** |
| **20%–30%** | 7,238 | 24.9% | 36.9% | **12.0%** |
| **30%–40%** | 6,693 | 34.9% | 43.4% | **8.5%** |
| **40%–50%** | 6,592 | 45.0% | 50.9% | **5.9%** |
| **50%–60%** | 6,630 | 55.0% | 56.1% | **1.1%** |
| **60%–70%** | 7,163 | 65.0% | 63.1% | **1.9%** |
| **70%–80%** | 7,911 | 75.1% | 69.8% | **5.3%** |
| **80%–90%** | 9,179 | 85.3% | 77.4% | **7.9%** |
| **90%–100%** | 30,177 | 97.6% | 92.0% | **5.6%** |

#### 2026 Deciles — AFTER C6 ($k=1.55$ + PAV Calibration)
| Predicted Probability Decile | Total Predictions | Mean Predicted $P$ | Observed Admission Rate | Calibration Error $|\bar{P} - \bar{y}|$ |
|------------------------------|-------------------|--------------------|-------------------------|--------------------------------------|
| **0%–10%** | 9,066 | 6.8% | 4.2% | **2.6%** |
| **10%–20%** | 13,828 | 16.0% | 15.5% | **0.5%** |
| **20%–30%** | 14,102 | 24.9% | 30.7% | **5.8%** |
| **30%–40%** | 11,239 | 34.5% | 43.9% | **9.4%** |
| **40%–50%** | 6,572 | 45.2% | 52.9% | **7.7%** |
| **50%–60%** | 8,020 | 54.9% | 59.8% | **4.9%** |
| **60%–70%** | 8,960 | 64.9% | 67.3% | **2.3%** |
| **70%–80%** | 12,542 | 75.1% | 77.1% | **1.9%** |
| **80%–90%** | 13,153 | 84.8% | 88.0% | **3.2%** |
| **90%–100%** | 15,796 | 94.4% | 96.1% | **1.8%** |

---

## 4. Safety & Refusal Policy (Incomplete Exams & Insufficient Series)

Every exam without multi-year full national coverage (including `NEET-UG`, `KEA-NEET`, `MAHA-NEET`, `TNDME-NEET`, `CLAT`, `AILET`, `CUET`, `KCET`, `MHT-CET`, `TNEA`, `WBJEE`, and `UPTAC`) and every $< 2$-cycle series (7,183 `insufficient_data` rows in `cf_cutoff_model_params`) returns `status: "insufficient_data", refused: true` with **zero probabilities, zero percentages, and zero Safe/Likely/Target/Reach buckets**. In addition, runtime service calls verify DB `cf_cutoff_model_params` metadata against compiled model constants (`model_version`, `variance_inflation_factor`, `calibration_checksum`) and refuse to serve odds (HTTP 503 `model_version_mismatch`) on any mismatch.
