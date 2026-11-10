/**
 * College Finder — Round Strategy Advisor (Phase 5 Task 3)
 *
 * Provides personalized strategy advice after each counselling round:
 *   • Evaluates Freeze, Float, and Slide (JoSAA) or Free Exit / Upgrade (MCC).
 *   • Computes candidate-specific upgrade probability using their choice list cutoffs.
 *   • Strictly articulates risk: Float/Slide has 0% risk of losing the current seat
 *     under JoSAA Rule 52 (provided online reporting is completed).
 *   • Cites official governance rules without issuing prescriptive commands.
 */

export interface StrategyChoice {
  position: number;
  collegeName: string;
  programName: string;
  admissionProbability: number;
  probabilityBand: string;
}

export interface RoundStrategyInput {
  authority: 'JoSAA' | 'MCC' | string;
  currentRound: number;
  totalRounds?: number;
  allottedChoicePosition: number | null; // null if unallotted
  allottedCollegeName?: string | null;
  allottedProgramName?: string | null;
  allottedQuota?: string | null;
  allottedCategory?: string | null;
  choiceList: StrategyChoice[];
}

export interface StrategyOption {
  optionKey: 'freeze' | 'float' | 'slide' | 'free_exit' | 'upgrade' | 'wait';
  title: string;
  summary: string;
  upgradeProbability: number; // 0.0 to 1.0
  riskOfLosingCurrentSeat: number; // 0.0 to 1.0
  governanceRule: string;
  mandatoryRequirements: string[];
  recommendationCondition: string;
}

export interface RoundStrategyAdvice {
  round: number;
  authority: string;
  isAllotted: boolean;
  currentSeat: {
    position: number | null;
    collegeName: string | null;
    programName: string | null;
  } | null;
  higherChoicesCount: number;
  overallUpgradeProbability: number;
  sameCollegeUpgradeProbability: number;
  options: StrategyOption[];
  criticalDeadlinesNotice: string;
  counselorSummary: string;
}

export function evaluateRoundStrategy(input: RoundStrategyInput): RoundStrategyAdvice {
  const isJoSAA = input.authority.toUpperCase() === 'JOSAA';
  const pos = input.allottedChoicePosition;
  const isAllotted = pos != null && pos > 0;
  const currentRound = input.currentRound;
  const totalRounds = input.totalRounds ?? (isJoSAA ? 5 : 4);
  const isFinalRound = currentRound >= totalRounds;

  const choices = input.choiceList || [];
  const higherChoices = isAllotted ? choices.filter(c => c.position < pos) : [];

  // Compute upgrade probabilities
  let higherUnallottedProb = 1.0;
  for (const hc of higherChoices) {
    const p = Math.max(0.001, Math.min(0.999, hc.admissionProbability));
    higherUnallottedProb *= (1.0 - p);
  }
  const overallUpgradeProbability = higherChoices.length > 0
    ? Math.round((1.0 - higherUnallottedProb) * 1000) / 1000
    : 0;

  // Same college higher choices
  const currentCollegeNorm = (input.allottedCollegeName || '').toLowerCase().trim();
  const sameCollegeHigher = higherChoices.filter(
    hc => hc.collegeName.toLowerCase().trim() === currentCollegeNorm,
  );
  let sameCollegeUnallottedProb = 1.0;
  for (const sc of sameCollegeHigher) {
    const p = Math.max(0.001, Math.min(0.999, sc.admissionProbability));
    sameCollegeUnallottedProb *= (1.0 - p);
  }
  const sameCollegeUpgradeProbability = sameCollegeHigher.length > 0
    ? Math.round((1.0 - sameCollegeUnallottedProb) * 1000) / 1000
    : 0;

  const options: StrategyOption[] = [];

  if (!isAllotted) {
    // Unallotted flow
    let remainingAnyProb = 1.0;
    for (const c of choices) {
      remainingAnyProb *= (1.0 - c.admissionProbability);
    }
    const remainingChance = Math.round((1.0 - remainingAnyProb) * 1000) / 1000;

    options.push({
      optionKey: 'wait',
      title: 'Automatic Progression to Next Round',
      summary: `You remain in the candidate pool for Round ${currentRound + 1}. No fee or reporting is required at this stage.`,
      upgradeProbability: remainingChance,
      riskOfLosingCurrentSeat: 0,
      governanceRule: isJoSAA ? 'JoSAA Business Rules 2022–2026, Rule 49' : 'MCC Information Bulletin Section 3.1',
      mandatoryRequirements: ['Monitor seat allotment announcement for subsequent rounds.'],
      recommendationCondition: 'Applicable automatically when no seat is allotted in the current round.',
    });

    return {
      round: currentRound,
      authority: input.authority,
      isAllotted: false,
      currentSeat: null,
      higherChoicesCount: choices.length,
      overallUpgradeProbability: remainingChance,
      sameCollegeUpgradeProbability: 0,
      options,
      criticalDeadlinesNotice: 'No action required until next round allotment is announced.',
      counselorSummary: `You were not allotted a seat in Round ${currentRound}. Your estimated probability of receiving an allotment in later rounds is ${(remainingChance * 100).toFixed(1)}%. Your submitted choice sheet remains active automatically.`,
    };
  }

  // Allotted flow
  if (isJoSAA) {
    // 1. FREEZE (JoSAA Rule 50)
    options.push({
      optionKey: 'freeze',
      title: 'Freeze (Lock Current Seat)',
      summary: `Accept your current seat at ${input.allottedCollegeName || 'allotted college'} (${input.allottedProgramName || 'allotted program'}) and exit further counselling rounds.`,
      upgradeProbability: 0,
      riskOfLosingCurrentSeat: 0,
      governanceRule: 'JoSAA Business Rules 2022–2026, Rule 50 ("Freeze")',
      mandatoryRequirements: [
        'Pay the mandatory Seat Acceptance Fee (SAF) online before the round deadline.',
        'Upload required documents for online verification.',
        'Respond promptly to any document verification query by the Virtual Reporting Center (VRC).',
      ],
      recommendationCondition: pos === 1
        ? 'This is your Choice #1 (Highest preference). Freezing is standard since no higher choices exist.'
        : 'Choose Freeze only if you are completely satisfied with this college and branch and do not wish to be considered for higher preferences.',
    });

    if (!isFinalRound && pos > 1) {
      // 2. FLOAT (JoSAA Rule 51)
      options.push({
        optionKey: 'float',
        title: 'Float (Upgrade to ANY Higher Preference)',
        summary: `Retain your current seat while participating in subsequent rounds for any of your ${higherChoices.length} higher-preference choices across all institutes.`,
        upgradeProbability: overallUpgradeProbability,
        riskOfLosingCurrentSeat: 0,
        governanceRule: 'JoSAA Business Rules 2022–2026, Rules 51(a) & 52',
        mandatoryRequirements: [
          'CRITICAL: You MUST pay the Seat Acceptance Fee (SAF) and complete document upload in Round ' + currentRound + '.',
          'If a higher choice is allotted in subsequent rounds, your current seat is automatically cancelled (Rule 52).',
          'If NO higher choice is allotted, your current seat remains 100% guaranteed (Rule 52).',
        ],
        recommendationCondition: `Strongly recommended if you prefer any of your ${higherChoices.length} higher choices over your current seat. Your calculated upgrade probability is ${(overallUpgradeProbability * 100).toFixed(1)}%.`,
      });

      // 3. SLIDE (JoSAA Rule 51(b))
      if (sameCollegeHigher.length > 0) {
        options.push({
          optionKey: 'slide',
          title: `Slide (Upgrade within ${input.allottedCollegeName || 'Same College'})`,
          summary: `Retain your current seat while seeking an upgrade ONLY to higher branches within ${input.allottedCollegeName || 'the same institute'}.`,
          upgradeProbability: sameCollegeUpgradeProbability,
          riskOfLosingCurrentSeat: 0,
          governanceRule: 'JoSAA Business Rules 2022–2026, Rules 51(b) & 52',
          mandatoryRequirements: [
            'Pay Seat Acceptance Fee and complete online document verification.',
            'Higher choices in other institutes will be bypassed.',
          ],
          recommendationCondition: `Best if you love the ${input.allottedCollegeName || 'current institute'} campus and want to stay there, but hope to shift to a higher branch (e.g. CSE or ECE). Calculated slide probability is ${(sameCollegeUpgradeProbability * 100).toFixed(1)}%.`,
        });
      }
    }
  } else {
    // MCC Counselling Logic
    if (currentRound === 1) {
      options.push({
        optionKey: 'upgrade',
        title: 'Report & Opt for Round 2 Upgrade',
        summary: 'Physically report to the allotted college with original documents, complete admission formalities, and submit willingness for Round 2 upgrade on the MCC portal.',
        upgradeProbability: overallUpgradeProbability,
        riskOfLosingCurrentSeat: 0,
        governanceRule: 'MCC Information Bulletin 2024–2026, Chapter 3 Section 3.2',
        mandatoryRequirements: [
          'Physical reporting at allotted medical college before Round 1 reporting deadline.',
          'Submit original certificates and college fee.',
          'Mark "Willingness for Round 2 Upgrade" on MCC portal during reporting.',
        ],
        recommendationCondition: 'Recommended if you wish to secure this seat while attempting to upgrade to higher preference medical colleges in Round 2.',
      });

      options.push({
        optionKey: 'free_exit',
        title: 'Free Exit (Round 1 Only)',
        summary: 'Do not report to the allotted college. In MCC Round 1, candidate can exit freely without forfeiting the security deposit.',
        upgradeProbability: overallUpgradeProbability,
        riskOfLosingCurrentSeat: 1.0,
        governanceRule: 'MCC Information Bulletin 2024–2026, Chapter 3 ("Free Exit Policy")',
        mandatoryRequirements: [
          'No reporting needed. Current seat will be released for Round 2.',
          'You remain eligible to participate in Round 2 with fresh choice filling.',
        ],
        recommendationCondition: 'Choose Free Exit only if you are completely uninterested in joining this allotted college under any circumstance.',
      });
    } else {
      options.push({
        optionKey: 'upgrade',
        title: 'Accept & Join / Round 2 Reporting',
        summary: 'Complete physical reporting. If participating in Round 3 (Mop-up), verify security deposit forfeiture rules.',
        upgradeProbability: overallUpgradeProbability,
        riskOfLosingCurrentSeat: 0,
        governanceRule: 'MCC Information Bulletin Chapter 4',
        mandatoryRequirements: ['Physical reporting and document submission at the allotted medical college.'],
        recommendationCondition: 'Standard procedure for Round 2 seat acceptance.',
      });
    }
  }

  const criticalDeadlinesNotice = isJoSAA
    ? 'MANDATORY SAFETY RULE: Under JoSAA Rule 58, failure to pay the Seat Acceptance Fee (SAF) and upload documents by the round deadline leads to IMMEDIATE FORFEITURE of the seat and PERMANENT DISQUALIFICATION from all subsequent JoSAA rounds.'
    : 'MANDATORY SAFETY RULE: Physical reporting with original certificates must be completed at the allotted institute before the published round deadline.';

  const counselorSummary = isFinalRound
    ? `This is Round ${currentRound} (Final JoSAA round for IITs). All choices must be Frozen and finalized for physical reporting.`
    : `You are allotted Choice #${pos} (${input.allottedCollegeName || 'College'}, ${input.allottedProgramName || 'Program'}). You have ${higherChoices.length} higher-preference choices remaining, with an estimated ${(overallUpgradeProbability * 100).toFixed(1)}% chance of upgrading in subsequent rounds. Floating carries 0% risk of losing your currently allotted seat as long as online reporting fees are paid on time.`;

  return {
    round: currentRound,
    authority: input.authority,
    isAllotted: true,
    currentSeat: {
      position: pos,
      collegeName: input.allottedCollegeName || null,
      programName: input.allottedProgramName || null,
    },
    higherChoicesCount: higherChoices.length,
    overallUpgradeProbability,
    sameCollegeUpgradeProbability,
    options,
    criticalDeadlinesNotice,
    counselorSummary,
  };
}
