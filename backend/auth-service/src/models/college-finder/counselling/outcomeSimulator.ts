/**
 * College Finder — Outcome Simulator (Phase 5 Task 4)
 *
 * Implements Monte Carlo simulation over model cutoff uncertainty to produce
 * empirical outcome distributions for a candidate's ordered choice list.
 *
 * Captures correlated counselling round drift via a latent macro competition factor
 * plus choice-specific idiosyncratic shocks.
 */

export interface SimChoiceInput {
  position: number;
  collegeName: string;
  programName: string;
  admissionProbability: number; // 0.0 to 1.0
  muLog?: number | null;
  sigmaLog?: number | null;
}

export interface SimulationOutcome {
  totalRuns: number;
  anySeatProbability: number; // e.g. 0.942 (94.2%)
  top3Probability: number; // e.g. 0.621 (62.1%)
  top5Probability: number;
  top10Probability: number;
  expectedChoiceRank: number; // average choice index allotted
  histogram: Array<{ bucket: string; count: number; probability: number }>;
  simulatedAt: string;
}

/**
 * Run Monte Carlo simulation for a given ordered choice list and candidate rank.
 */
export function simulateChoiceListOutcomes(
  choices: SimChoiceInput[],
  candidateRank: number,
  numRuns: number = 2000,
  correlationRho: number = 0.5,
): SimulationOutcome {
  if (!choices || choices.length === 0) {
    return {
      totalRuns: numRuns,
      anySeatProbability: 0,
      top3Probability: 0,
      top5Probability: 0,
      top10Probability: 0,
      expectedChoiceRank: 0,
      histogram: [{ bucket: 'No Allotment', count: numRuns, probability: 1.0 }],
      simulatedAt: new Date().toISOString(),
    };
  }

  // Pre-calculate inverse standard normal threshold for probability approximation
  // if muLog/sigmaLog are not provided.
  // z_thresh = Phi^{-1}(P)
  const thresholds = choices.map(c => {
    const p = Math.max(0.0001, Math.min(0.9999, c.admissionProbability));
    // Rational approximation of inverse CDF
    return invNormCdf(p);
  });

  const sqrtRho = Math.sqrt(correlationRho);
  const sqrtOneMinusRho = Math.sqrt(1 - correlationRho);

  let allottedCount = 0;
  let top3Count = 0;
  let top5Count = 0;
  let top10Count = 0;
  let sumAllottedRank = 0;

  const bucketCounts: Record<string, number> = {
    'Top 3 Choices': 0,
    'Choices 4–6': 0,
    'Choices 7–10': 0,
    'Choices 11–20': 0,
    'Choices 21+': 0,
    'No Allotment': 0,
  };

  for (let run = 0; run < numRuns; run++) {
    // Macro market shock for this counselling year simulation
    const zMarket = sampleStandardNormal();
    let allottedPosition = -1;

    for (let k = 0; k < choices.length; k++) {
      const choice = choices[k];
      const zIdio = sampleStandardNormal();
      const zCombined = sqrtRho * zMarket + sqrtOneMinusRho * zIdio;

      let qualifies = false;
      if (choice.muLog != null && choice.sigmaLog != null && choice.sigmaLog > 0) {
        // Model with explicit log-normal distribution
        const simulatedCutoff = Math.exp(choice.muLog + choice.sigmaLog * zCombined);
        qualifies = candidateRank <= simulatedCutoff;
      } else {
        // Model using correlated normal threshold: qualifies if zCombined <= threshold
        qualifies = zCombined <= thresholds[k];
      }

      if (qualifies) {
        allottedPosition = k + 1; // 1-based position
        break; // Stop: Indian counselling awards highest-preference qualified seat
      }
    }

    if (allottedPosition > 0) {
      allottedCount++;
      sumAllottedRank += allottedPosition;

      if (allottedPosition <= 3) {
        top3Count++;
        bucketCounts['Top 3 Choices']++;
      } else if (allottedPosition <= 6) {
        bucketCounts['Choices 4–6']++;
      } else if (allottedPosition <= 10) {
        bucketCounts['Choices 7–10']++;
      } else if (allottedPosition <= 20) {
        bucketCounts['Choices 11–20']++;
      } else {
        bucketCounts['Choices 21+']++;
      }

      if (allottedPosition <= 5) top5Count++;
      if (allottedPosition <= 10) top10Count++;
    } else {
      bucketCounts['No Allotment']++;
    }
  }

  const anySeatProbability = Math.round((allottedCount / numRuns) * 1000) / 1000;
  const top3Probability = Math.round((top3Count / numRuns) * 1000) / 1000;
  const top5Probability = Math.round((top5Count / numRuns) * 1000) / 1000;
  const top10Probability = Math.round((top10Count / numRuns) * 1000) / 1000;
  const expectedChoiceRank = allottedCount > 0
    ? Math.round((sumAllottedRank / allottedCount) * 10) / 10
    : 0;

  const histogram = Object.entries(bucketCounts).map(([bucket, count]) => ({
    bucket,
    count,
    probability: Math.round((count / numRuns) * 1000) / 1000,
  }));

  return {
    totalRuns: numRuns,
    anySeatProbability,
    top3Probability,
    top5Probability,
    top10Probability,
    expectedChoiceRank,
    histogram,
    simulatedAt: new Date().toISOString(),
  };
}

/**
 * Box-Muller standard normal generator.
 */
function sampleStandardNormal(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/**
 * Standard normal inverse cumulative distribution function (Winitzki / Beasley-Springer-Moro approximation).
 */
export function invNormCdf(p: number): number {
  if (p <= 0) return -6.0;
  if (p >= 1) return 6.0;
  if (p === 0.5) return 0.0;

  // Rational approximation for central and tail regions
  const a = [
    -3.969683028665376e+01,
     2.209460984245205e+02,
    -2.759285104469687e+02,
     1.383577518672690e+02,
    -3.066479806614716e+01,
     2.506628277459239e+00,
  ];
  const b = [
    -5.447609879822406e+01,
     1.615858368580409e+02,
    -1.556989798598866e+02,
     6.680131188771972e+01,
    -1.328068155288572e+01,
  ];
  const c = [
    -7.784894002430293e-03,
    -3.223964580411365e-01,
    -2.400758277161838e+00,
    -2.549732539343734e+00,
     4.374664141464968e+00,
     2.938163982698783e+00,
  ];
  const d = [
     7.784695709041462e-03,
     3.224671290700398e-01,
     2.445134137142996e+00,
     3.754408661907416e+00,
  ];

  const q = p < 0.5 ? p : 1.0 - p;
  let r: number;

  if (q > 0.02425) {
    const y = q - 0.5;
    const y2 = y * y;
    r = ((((a[0]*y2 + a[1])*y2 + a[2])*y2 + a[3])*y2 + a[4])*y2 + a[5];
    r = (r * y) / (((((b[0]*y2 + b[1])*y2 + b[2])*y2 + b[3])*y2 + b[4])*y2 + 1.0);
  } else {
    const y = Math.sqrt(-2.0 * Math.log(q));
    r = ((((c[0]*y + c[1])*y + c[2])*y + c[3])*y + c[4])*y + c[5];
    r = r / ((((d[0]*y + d[1])*y + d[2])*y + d[3])*y + 1.0);
  }

  return p < 0.5 ? -r : r;
}
