/**
 * Phase 10: Law, Management, and Central Universities Test Suite
 *
 * Covers:
 *   1. Law Adapters & Category Rules (CLAT & AILET, NLU resolution, BCI statutory accreditations)
 *   2. Management Profile-Fit Model & Predictor Safeguard (Composite scoring reality, no false probabilities, NIRF/AICTE links)
 *   3. Central Universities / CUET Adapter (DU CSAS score handling, derived_from_allotment attribution)
 *   4. Multi-Stream Program Taxonomy & Aliases (Law, Management, Arts, Science, Commerce)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  lookupStateCategory,
  STATE_CATEGORY_DEFINITIONS,
} from '../../services/college-finder/adapters/stateCategoryRules';
import {
  getAdapter,
  getAdapterByCounsellingBody,
  getRegisteredAdapters,
} from '../../services/college-finder/adapters/stateAdapterRegistry';
import { ClatLawAdapter } from '../../services/college-finder/adapters/ClatLawAdapter';
import { AiletLawAdapter } from '../../services/college-finder/adapters/AiletLawAdapter';
import { CuetCentralUnivAdapter } from '../../services/college-finder/adapters/CuetCentralUnivAdapter';
import { cfManagementService } from '../../services/college-finder/cfManagementService';
import {
  CfManagementProfile,
  CfAccreditation,
  CfProgramTaxonomy,
  CfCutoff,
  CfCollege,
} from '../../models/college-finder';

describe('Phase 10: Law, Management, and Central Universities', () => {

  // ── 1. Law: CLAT and AILET Adapters & BCI Recognition ────────────────────────

  describe('1. Law: CLAT, AILET, and BCI Accreditations', () => {
    it('1.1 registers CLAT and AILET adapters in the state adapter registry', () => {
      const adapters = getRegisteredAdapters();
      const clat = adapters.find((a) => a.exam === 'CLAT');
      const ailet = adapters.find((a) => a.exam === 'AILET');

      assert.ok(clat, 'CLAT adapter should be registered');
      assert.equal(clat.stream, 'Law');
      assert.equal(clat.rankKind, 'rank');
      assert.equal(clat.counsellingBody, 'Consortium of NLUs');

      assert.ok(ailet, 'AILET adapter should be registered');
      assert.equal(ailet.stream, 'Law');
      assert.equal(ailet.rankKind, 'rank');
      assert.equal(ailet.counsellingBody, 'NLU Delhi');
    });

    it('1.2 maps CLAT categories with legal citations and domicile rules', () => {
      const gen = lookupStateCategory('All India', 'Consortium of NLUs', 'GENERAL');
      assert.equal(gen.canonicalCategory, 'OPEN');
      assert.equal(gen.quotaScope, 'All India');
      assert.equal(gen.genderPool, 'Gender-Neutral');
      assert.match(gen.citationRuleRef || '', /Consortium of NLUs/);

      const obc = lookupStateCategory('All India', 'Consortium of NLUs', 'OBC-NCL');
      assert.equal(obc.canonicalCategory, 'OBC-NCL');

      const sc = lookupStateCategory('All India', 'Consortium of NLUs', 'SC');
      assert.equal(sc.canonicalCategory, 'SC');

      const st = lookupStateCategory('All India', 'Consortium of NLUs', 'ST');
      assert.equal(st.canonicalCategory, 'ST');

      const ews = lookupStateCategory('All India', 'Consortium of NLUs', 'EWS');
      assert.equal(ews.canonicalCategory, 'GEN-EWS');

      const wGen = lookupStateCategory('All India', 'Consortium of NLUs', 'W-GENERAL');
      assert.equal(wGen.canonicalCategory, 'OPEN');
      assert.equal(wGen.genderPool, 'Female-only');

      const kaDom = lookupStateCategory('All India', 'Consortium of NLUs', 'KA-GENERAL');
      assert.equal(kaDom.canonicalCategory, 'OPEN');
      assert.equal(kaDom.quotaScope, 'State Level');
      assert.match(kaDom.citationRuleRef || '', /Karnataka/);
    });

    it('1.3 maps AILET categories with legal citations', () => {
      const gen = lookupStateCategory('Delhi', 'NLU Delhi', 'GENERAL');
      assert.equal(gen.canonicalCategory, 'OPEN');
      assert.match(gen.citationRuleRef || '', /NLU Delhi Admission Announcement/);

      const obc = lookupStateCategory('Delhi', 'NLU Delhi', 'OBC-NCL');
      assert.equal(obc.canonicalCategory, 'OBC-NCL');

      const sc = lookupStateCategory('Delhi', 'NLU Delhi', 'SC');
      assert.equal(sc.canonicalCategory, 'SC');

      const ews = lookupStateCategory('Delhi', 'NLU Delhi', 'EWS');
      assert.equal(ews.canonicalCategory, 'GEN-EWS');

      const pwd = lookupStateCategory('Delhi', 'NLU Delhi', 'PWD');
      assert.equal(pwd.canonicalCategory, 'OPEN');
      assert.match(pwd.citationRuleRef || '', /RPwD Act/);
    });

    it('1.4 parses CLAT raw allotment data correctly into normalized records', async () => {
      const adapter = new ClatLawAdapter();
      const rawPayload = JSON.stringify([
        {
          institute_code: 'U-0238',
          institute_name: 'National Law School of India University, Bengaluru',
          program_name: 'B.A. LL.B. (Hons.)',
          category: 'GENERAL',
          quota: 'All India',
          gender: 'Gender-Neutral',
          opening_rank: 1,
          closing_rank: 104,
        },
        {
          institute_code: 'U-0583',
          institute_name: 'West Bengal National University of Juridical Sciences, Kolkata',
          program_name: 'B.A. LL.B. (Hons.)',
          category: 'OBC-NCL',
          quota: 'All India',
          gender: 'Gender-Neutral',
          opening_rank: 450,
          closing_rank: 1120,
        },
      ]);

      const parsed = await adapter.parse(Buffer.from(rawPayload, 'utf-8'), {
        state: adapter.state,
        counsellingBody: adapter.counsellingBody,
        exam: adapter.exam,
        stream: adapter.stream,
        year: 2024,
        round: '1',
        format: 'json',
        filePath: 'clat_sample.json',
      });

      assert.equal(parsed.length, 2);
      assert.equal(parsed[0].openingRank, 1);
      assert.equal(parsed[0].closingRank, 104);
      assert.equal(parsed[0].cutoffMethod, 'official');
      assert.equal(parsed[1].closingRank, 1120);
    });

    it('1.5 verifies BCI statutory recognition data exists in dev database', async () => {
      const bciAccreditations = await CfAccreditation.findAll({
        where: { body: 'BCI' },
      });
      assert.ok(bciAccreditations.length > 0, 'Expected BCI accreditations in database');
      for (const bci of bciAccreditations) {
        assert.equal(bci.body, 'BCI');
        assert.equal(bci.framework, 'statutory');
        assert.equal(bci.status, 'accredited');
        assert.ok(bci.sourceRef || bci.docHash, 'BCI accreditation must contain official source reference or hash');
      }
    });
  });

  // ── 2. Management: Profile-Fit Model & Predictor Safeguards ──────────────────

  describe('2. Management: Profile-Fit Model & Non-Probabilistic Assessment', () => {
    it('2.1 evaluates profile fit honestly without misleading rank probabilities', async () => {
      const evaluation = await cfManagementService.evaluateProfileFit({
        catPercentile: 99.5,
        varcPercentile: 98.0,
        dilrPercentile: 97.5,
        qaPercentile: 99.0,
        workExMonths: 24,
        graduationStream: 'Arts',
        category: 'OPEN',
        examCode: 'CAT',
      });

      assert.ok(evaluation.length > 0, 'Should return evaluated management profiles');
      const iima = evaluation.find((e) => e.collegeName.includes('Ahmedabad'));
      assert.ok(iima, 'IIM Ahmedabad should be evaluated');

      // Evaluates overall and sectional thresholds
      assert.equal(iima.meetsOverallThreshold, true);
      assert.equal(iima.meetsSectionalThreshold, true);

      // Verifies work-ex check against batch IQR (25th - 75th percentile)
      assert.equal(iima.workExAssessment.category, 'Within Batch Middle 50% (IQR)');

      // Verifies non-engineering academic diversity boost was recognized
      assert.equal(iima.academicDiversityAdvantage.eligible, true);

      // Verifies explicit non-probabilistic disclosure is present on every evaluated institute
      assert.ok(iima.governanceNote.includes('composite score') || iima.governanceNote.includes('Shortlisting threshold'));
      assert.ok(iima.thresholdNotice.includes('shortlisting threshold'));
    });

    it('2.2 flags candidates who miss sectional cutoffs despite high overall score', async () => {
      const evaluation = await cfManagementService.evaluateProfileFit({
        catPercentile: 99.8,
        varcPercentile: 99.5,
        dilrPercentile: 99.5,
        qaPercentile: 62.0, // Fails 70/80 QA sectional threshold
        workExMonths: 12,
        graduationStream: 'Engineering',
        examCode: 'CAT',
      });

      const iima = evaluation.find((e) => e.collegeName.includes('Ahmedabad'));
      assert.ok(iima);
      assert.equal(iima.meetsOverallThreshold, true);
      assert.equal(iima.meetsSectionalThreshold, false);
      assert.equal(iima.sectionalDetails.qa.passed, false);
      assert.equal(iima.fitTier, 'Below Shortlist Cutoff');
    });

    it('2.3 attaches NIRF placement median salary and AICTE intake where available', async () => {
      const evaluation = await cfManagementService.evaluateProfileFit({
        catPercentile: 98.0,
        workExMonths: 20,
        graduationStream: 'Commerce',
        examCode: 'CAT',
      });

      let foundPlacement = false;
      for (const item of evaluation) {
        if (item.placementOverview?.medianSalaryInr) {
          assert.ok(item.placementOverview.medianSalaryInr > 0);
          foundPlacement = true;
          break;
        }
      }
      assert.ok(foundPlacement, 'Expected at least one B-school to have linked NIRF placement data');
    });

    it('2.4 ensures all seeded management profiles have audited sources and explicit threshold notice', async () => {
      const profiles = await cfManagementService.listProfiles();
      assert.ok(profiles.length >= 7, 'Expected at least 7 top B-school profiles');

      for (const prof of profiles) {
        assert.ok(Number(prof.minOverallPercentile) > 0, 'Must have min overall percentile threshold');
        assert.ok(prof.thresholdNotice, 'Must have threshold notice');
        assert.equal(prof.thresholdNotice, 'shortlisting threshold, not an admission guarantee');
        assert.ok(prof.source, 'Must have linked primary source receipt');
        assert.ok(prof.source.sourceUrl, 'Source must have URL');
      }
    });
  });

  // ── 3. Central Universities: CUET & Derived Cutoff Method ────────────────────

  describe('3. Central Universities: CUET Adapter & Derived Cutoffs', () => {
    it('3.1 registers CUET Central Universities adapter with score metric', () => {
      const cuet = getAdapterByCounsellingBody('DU CSAS');
      assert.ok(cuet, 'DU CSAS adapter should be registered');
      assert.equal(cuet.exam, 'CUET');
      assert.equal(cuet.stream, 'CentralUniv');
      assert.equal(cuet.rankKind, 'score');
      assert.equal(cuet.scoreMax, 800);
    });

    it('3.2 maps CUET categories with DU CSAS admission bulletin citations', () => {
      const ur = lookupStateCategory('Delhi', 'DU CSAS', 'UR');
      assert.equal(ur.canonicalCategory, 'OPEN');
      assert.match(ur.citationRuleRef || '', /CSAS/);

      const obc = lookupStateCategory('Delhi', 'DU CSAS', 'OBC-NCL');
      assert.equal(obc.canonicalCategory, 'OBC-NCL');

      const sc = lookupStateCategory('Delhi', 'DU CSAS', 'SC');
      assert.equal(sc.canonicalCategory, 'SC');

      const ews = lookupStateCategory('Delhi', 'DU CSAS', 'EWS');
      assert.equal(ews.canonicalCategory, 'GEN-EWS');
    });

    it('3.3 enforces cutoff_method = derived_from_allotment on CUET allotment parsing', async () => {
      const adapter = new CuetCentralUnivAdapter();
      const rawPayload = JSON.stringify([
        {
          institute_code: 'C-6380',
          institute_name: 'St. Stephen\'s College, Delhi',
          program_name: 'B.A. (Hons.) Economics',
          category: 'UR',
          quota: 'All India',
          gender: 'Gender-Neutral',
          opening_score: 792,
          closing_score: 785,
        },
      ]);

      const parsed = await adapter.parse(Buffer.from(rawPayload, 'utf-8'), {
        state: adapter.state,
        counsellingBody: adapter.counsellingBody,
        exam: adapter.exam,
        stream: adapter.stream,
        year: 2024,
        round: '1',
        format: 'json',
        filePath: 'du_csas_sample.json',
      });

      assert.equal(parsed.length, 1);
      assert.equal(parsed[0].rankKind, 'score');
      assert.equal(parsed[0].openingScore, 792);
      assert.equal(parsed[0].closingScore, 785);
      // HARD REQUIREMENT: All CUET last-allotted scores must be derived_from_allotment
      assert.equal(parsed[0].cutoffMethod, 'derived_from_allotment');
    });

    it('3.4 verifies live CUET cutoffs in database have cutoff_method = derived_from_allotment', async () => {
      const cuetCutoffs = await CfCutoff.findAll({
        where: { examCode: 'CUET' },
      });

      assert.ok(cuetCutoffs.length > 0, 'CUET cutoffs should exist in database');
      for (const cutoff of cuetCutoffs) {
        assert.equal(
          cutoff.cutoffMethod,
          'derived_from_allotment',
          'CUET cutoffs derived from allocation lists MUST be labeled derived_from_allotment'
        );
      }
    });
  });

  // ── 4. Program Taxonomy: Expansion to Law, Management & Arts/Science/Commerce ─

  describe('4. Multi-Stream Program Taxonomy & Aliases', () => {
    it('4.1 includes standard degree programs across all newly supported streams', async () => {
      const taxonomy = await CfProgramTaxonomy.findAll();
      assert.ok(taxonomy.length >= 40, 'Taxonomy should contain expanded programmes');

      // Law
      const ballb = taxonomy.find((t) => t.degree === 'B.A. LL.B. (Hons.)');
      assert.ok(ballb, 'B.A. LL.B. (Hons.) should exist in taxonomy');
      assert.equal(ballb.discipline, 'Law');
      assert.ok(ballb.aliases.length > 0);

      const llm = taxonomy.find((t) => t.degree === 'LL.M.');
      assert.ok(llm, 'LL.M. should exist in taxonomy');
      assert.equal(llm.discipline, 'Law');

      // Management
      const mba = taxonomy.find((t) => t.branchCanonical.includes('Business Analytics'));
      assert.ok(mba, 'MBA Business Analytics should exist');
      assert.equal(mba.discipline, 'Management');

      // Arts & Humanities
      const baEcon = taxonomy.find((t) => t.degree === 'B.A.' && t.branchCanonical.includes('Economics'));
      assert.ok(baEcon, 'B.A. (Hons.) Economics should exist');
      assert.equal(baEcon.discipline, 'Arts');

      // Science
      const bscCs = taxonomy.find((t) => t.degree === 'B.Sc.' && t.branchCanonical.includes('Computer Science'));
      assert.ok(bscCs, 'B.Sc. (Hons.) Computer Science should exist');
      assert.equal(bscCs.discipline, 'Science');

      // Commerce
      const bcom = taxonomy.find((t) => t.degree === 'B.Com.' && t.branchCanonical.includes('B.Com. (Hons.)'));
      assert.ok(bcom, 'B.Com. (Hons.) should exist');
      assert.equal(bcom.discipline, 'Commerce');
    });
  });
});
