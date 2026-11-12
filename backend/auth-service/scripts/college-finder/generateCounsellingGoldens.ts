/**
 * College Finder — Generate Counselling Copilot Golden Personas (Phase 5)
 *
 * Runs the choice-list optimizer and Monte Carlo outcome simulator for 6 distinct personas:
 *   1. Persona 1: High-Rank JEE Advanced (AIR 450, OPEN, Gender-Neutral, MH)
 *   2. Persona 2: Female JEE Advanced (AIR 1,850, GEN-EWS, Female-only, RJ)
 *   3. Persona 3: Competitive JEE Main (AIR 14,200, OBC-NCL, HS Rajasthan vs Top NITs OS)
 *   4. Persona 4: Moderate JEE Main (AIR 58,000, SC, Gender-Neutral, UP)
 *   5. Persona 5: High-Rank NEET UG (AIR 850, OPEN, Delhi Quota & AIQ)
 *   6. Persona 6: PwD Candidate (JEE Main AIR 38,000, OBC-NCL-PwD Rank 45, JoSAA Rule 48)
 *
 * Saves verified output to docs/college-finder/goldens/counselling-copilot-goldens.json.
 */

import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import sequelize from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { predictCollegesV2 } from '../../src/models/college-finder/predictor/probabilisticPredictor';
import { buildOptimizedChoiceList, UserCounsellingPreferences } from '../../src/models/college-finder/counselling/choiceListOptimizer';
import { simulateChoiceListOutcomes } from '../../src/models/college-finder/counselling/outcomeSimulator';

interface GoldenPersonaDefinition {
  personaId: string;
  title: string;
  description: string;
  exam: string;
  rank: number;
  categoryRank?: number | null;
  category: string;
  gender: string;
  homeState: string;
  isPwD: boolean;
  preferences: UserCounsellingPreferences;
}

const GOLDEN_PERSONAS: GoldenPersonaDefinition[] = [
  {
    personaId: 'persona_01_jee_adv_top_ranker',
    title: 'Top JEE Advanced Aspirant (Dream IIT CSE/MnC)',
    description: 'JEE Advanced AIR 450, OPEN, Gender-Neutral, Maharashtra domicile. Aiming for Top 5 IITs with heavy weight on Branch and Prestige.',
    exam: 'JEE-Advanced',
    rank: 450,
    category: 'OPEN',
    gender: 'male',
    homeState: 'Maharashtra',
    isPwD: false,
    preferences: {
      weights: { branch: 0.50, prestige: 0.35, location: 0.10, fees: 0.0, placement: 0.05 },
      preferredStates: ['Maharashtra', 'Delhi', 'Karnataka'],
      homeState: 'Maharashtra',
      branchWeights: {
        'Computer Science': 100,
        'Data Science': 95,
        'Mathematics and Computing': 90,
        'Electrical': 80,
      },
      minLikelyChoices: 3,
      maxListLength: 25,
    },
  },
  {
    personaId: 'persona_02_jee_adv_female_ews',
    title: 'Female JEE Advanced Aspirant (Female Supernumerary Pool)',
    description: 'JEE Advanced AIR 1,850, GEN-EWS Rank 180, Female, Rajasthan domicile. Utilizing JoSAA Rule 46 Female Supernumerary Quota.',
    exam: 'JEE-Advanced',
    rank: 1850,
    categoryRank: 180,
    category: 'GEN-EWS',
    gender: 'female',
    homeState: 'Rajasthan',
    isPwD: false,
    preferences: {
      weights: { branch: 0.45, prestige: 0.30, location: 0.15, fees: 0.05, placement: 0.05 },
      preferredStates: ['Rajasthan', 'Delhi', 'Uttar Pradesh'],
      homeState: 'Rajasthan',
      branchWeights: {
        'Computer Science': 100,
        'Electrical': 85,
        'Mechanical': 70,
      },
      minLikelyChoices: 4,
      maxListLength: 30,
    },
  },
  {
    personaId: 'persona_03_jee_main_obc_nit_focus',
    title: 'Competitive JEE Main Aspirant (MNIT Jaipur HS vs Top NITs OS)',
    description: 'JEE Main AIR 14,200, OBC-NCL Rank 2,900, Gender-Neutral, Rajasthan domicile. Balances MNIT Jaipur Home State vs Top NITs (Trichy, Surathkal, Rourkela) Other State.',
    exam: 'JEE-Main',
    rank: 14200,
    categoryRank: 2900,
    category: 'OBC-NCL',
    gender: 'male',
    homeState: 'Rajasthan',
    isPwD: false,
    preferences: {
      weights: { branch: 0.35, prestige: 0.25, location: 0.25, fees: 0.05, placement: 0.10 },
      preferredStates: ['Rajasthan', 'Tamil Nadu', 'Karnataka', 'Delhi'],
      homeState: 'Rajasthan',
      branchWeights: {
        'Computer Science': 100,
        'Information Technology': 95,
        'Electronics and Communication': 85,
        'Electrical': 75,
      },
      minLikelyChoices: 5,
      maxListLength: 35,
    },
  },
  {
    personaId: 'persona_04_jee_main_sc_moderate',
    title: 'Moderate JEE Main Aspirant (IIITs, GFTIs, and State Options)',
    description: 'JEE Main AIR 58,000, SC Rank 2,600, Gender-Neutral, Uttar Pradesh domicile. Value-conscious targeting IIITs, GFTIs, and MNNIT Allahabad.',
    exam: 'JEE-Main',
    rank: 58000,
    categoryRank: 2600,
    category: 'SC',
    gender: 'male',
    homeState: 'Uttar Pradesh',
    isPwD: false,
    preferences: {
      weights: { branch: 0.35, prestige: 0.20, location: 0.15, fees: 0.15, placement: 0.15 },
      preferredStates: ['Uttar Pradesh', 'Delhi', 'Madhya Pradesh'],
      homeState: 'Uttar Pradesh',
      branchWeights: {
        'Computer Science': 100,
        'Information Technology': 90,
        'Electronics': 80,
      },
      minLikelyChoices: 5,
      maxListLength: 40,
    },
  },
  {
    personaId: 'persona_05_neet_ug_top_ranker',
    title: 'High-Rank NEET UG Candidate (Delhi Quota & AIQ Medical)',
    description: 'NEET UG AIR 850, OPEN, Gender-Neutral, Delhi schooling domicile. Eligible for 15% AIQ and Delhi Institutional Quota (MAMC, VMMC).',
    exam: 'NEET-UG',
    rank: 850,
    category: 'OPEN',
    gender: 'male',
    homeState: 'Delhi',
    isPwD: false,
    preferences: {
      weights: { branch: 0.20, prestige: 0.50, location: 0.25, fees: 0.05, placement: 0.0 },
      preferredStates: ['Delhi', 'Chandigarh', 'Puducherry'],
      homeState: 'Delhi',
      minLikelyChoices: 3,
      maxListLength: 20,
    },
  },
  {
    personaId: 'persona_06_jee_main_pwd',
    title: 'PwD Candidate (JoSAA Rule 48 Reservation)',
    description: 'JEE Main AIR 38,000, OBC-NCL-PwD Rank 45, Gender-Neutral, Bihar domicile. Qualifying for PwD reserved seats across NITs and IIITs under JoSAA Rule 48.',
    exam: 'JEE-Main',
    rank: 38000,
    categoryRank: 45,
    category: 'OBC-NCL',
    gender: 'male',
    homeState: 'Bihar',
    isPwD: true,
    preferences: {
      weights: { branch: 0.40, prestige: 0.35, location: 0.15, fees: 0.05, placement: 0.05 },
      preferredStates: ['Bihar', 'Delhi', 'West Bengal', 'Uttar Pradesh'],
      homeState: 'Bihar',
      minLikelyChoices: 4,
      maxListLength: 30,
    },
  },
];

async function generateAllGoldens() {
  await assertAllowedDb('generateAllGoldens', sequelize);
  console.log('Generating Counselling Copilot Golden Personas...');

  const goldenResults: any[] = [];

  for (const p of GOLDEN_PERSONAS) {
    console.log(`\nProcessing ${p.personaId}: ${p.title}...`);

    // 1. Predict candidate programs from dev DB
    const pred = await predictCollegesV2({
      exam: p.exam,
      rank: p.rank,
      categoryRank: p.categoryRank,
      category: p.category,
      gender: p.gender,
      homeState: p.homeState,
      limit: 150,
    });

    const candidates = pred.items.map(r => ({
      collegeId: r.college.id,
      collegeName: r.college.name,
      state: r.college.state,
      district: r.college.district || undefined,
      nirfRank: r.college.latest_nirf_rank,
      tier: r.college.college_type || undefined,
      programName: r.programme.name,
      branchGroup: r.programme.stream || undefined,
      quota: r.seat.quota,
      seatType: r.seat.seat_type,
      genderPool: r.seat.gender_pool,
      rankBasis: r.seat.rank_basis,
      admissionProbability: r.probability.value,
      probabilityBand: r.probability.band,
      isPinned: false,
    }));

    // 2. Run optimizer
    const optResult = buildOptimizedChoiceList(candidates, p.preferences);

    // 3. Run Monte Carlo outcome simulator
    const simInputs = optResult.choices.map(c => ({
      position: c.position,
      collegeName: c.collegeName,
      programName: c.programName,
      admissionProbability: c.admissionProbability,
    }));

    const simResult = simulateChoiceListOutcomes(simInputs, p.rank, 2000);

    goldenResults.push({
      persona_id: p.personaId,
      title: p.title,
      description: p.description,
      input: {
        exam: p.exam,
        rank: p.rank,
        categoryRank: p.categoryRank ?? null,
        category: p.category,
        gender: p.gender,
        homeState: p.homeState,
        isPwD: p.isPwD,
      },
      optimized_choice_sheet: {
        total_choices: optResult.totalChoices,
        total_seat_probability: optResult.totalSeatProbability,
        likely_or_better_count: optResult.likelyOrBetterCount,
        reach_count: optResult.reachCount,
        target_count: optResult.targetCount,
        safe_count: optResult.safeCount,
        top_choices_sample: optResult.choices.slice(0, 5).map(c => ({
          position: c.position,
          college: c.collegeName,
          program: c.programName,
          quota: c.quota,
          seat_type: c.seatType,
          admission_probability: c.admissionProbability,
          marginal_probability: c.marginalProbability,
          utility_score: c.utilityScore,
          band: c.probabilityBand,
        })),
        safety_cushion_sample: optResult.choices.slice(-3).map(c => ({
          position: c.position,
          college: c.collegeName,
          program: c.programName,
          quota: c.quota,
          admission_probability: c.admissionProbability,
          band: c.probabilityBand,
        })),
      },
      simulation_outcomes: {
        total_runs: simResult.totalRuns,
        any_seat_probability: simResult.anySeatProbability,
        top_3_probability: simResult.top3Probability,
        top_5_probability: simResult.top5Probability,
        expected_choice_rank: simResult.expectedChoiceRank,
        histogram: simResult.histogram,
      },
    });

    console.log(`  ✔ Optimized ${optResult.totalChoices} choices | Seat Prob: ${(optResult.totalSeatProbability * 100).toFixed(1)}% | Top 3 Sim: ${(simResult.top3Probability * 100).toFixed(1)}%`);
  }

  const outputPath = path.resolve(__dirname, '../../../../docs/college-finder/goldens/counselling-copilot-goldens.json');
  const payload = {
    title: 'CareerPilot Counselling Copilot Golden Personas Suite',
    generated_at: new Date().toISOString(),
    total_personas: goldenResults.length,
    personas: goldenResults,
  };

  fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`\n🎉 Successfully saved 6 golden personas to:\n${outputPath}`);
  process.exit(0);
}

generateAllGoldens().catch(err => {
  console.error('Failed to generate goldens:', err);
  process.exit(1);
});
