/**
 * College Finder — JoSAA Ingestion Unit Test Suite (Phase 2)
 *
 * Tests:
 *   • CSV and HTML table parsing
 *   • Preparatory rank 'P' suffix stripping and boolean flag
 *   • Rank kind classification (IIT -> JEE-Advanced, NIT/IIIT/GFTI -> JEE-Main-CRL)
 *   • Programme string decomposition (branch, degree, duration, dual-degree flag)
 *   • Validation breach enforcement (opening > closing, non-positive ranks)
 *   • Remote fetcher safety gating (CF_JOSAA_FETCH_ENABLED disabled by default)
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseJosaaCsv,
  parseJosaaHtml,
  determineRankKind,
  determineRankBasis,
} from '../../services/college-finder/josaaParser';
import {
  parseJosaaProgramString,
} from '../../services/college-finder/josaaProgramParser';
import {
  JosaaFetcher,
  CfFetchDisabledError,
} from '../../services/college-finder/josaaFetcher';

describe('JoSAA Ingestion Unit Tests (Phase 2)', () => {
  describe('1. Parser & Rank Kind Determination', () => {
    it('correctly classifies IIT institutes as JEE-Advanced', () => {
      assert.equal(
        determineRankKind('Indian Institute of Technology Bombay'),
        'JEE-Advanced',
      );
      assert.equal(
        determineRankKind('Indian Institute of Technology (BHU) Varanasi'),
        'JEE-Advanced',
      );
    });

    it('correctly classifies NIT, IIIT, and GFTI institutes as JEE-Main-CRL', () => {
      assert.equal(
        determineRankKind('National Institute of Technology Tiruchirappalli'),
        'JEE-Main-CRL',
      );
      assert.equal(
        determineRankKind('Indian Institute of Information Technology Allahabad'),
        'JEE-Main-CRL',
      );
      assert.equal(
        determineRankKind('Assam University, Silchar'),
        'JEE-Main-CRL',
      );
    });

    it('parses CSV rows and extracts all normalized fields', () => {
      const csv = `Institute,Academic Program Name,Quota,Seat Type,Gender,Opening Rank,Closing Rank
"Indian Institute of Technology Bombay","Computer Science and Engineering (4 Years, Bachelor of Technology)",AI,OPEN,Gender-Neutral,1,66
"National Institute of Technology Calicut","Civil Engineering (4 Years, Bachelor of Technology)",HS,OBC-NCL,"Female-only (including Supernumerary)",12000,18500`;

      const rows = parseJosaaCsv(csv, 2026, '1');
      assert.equal(rows.length, 2);

      // Row 1 (IIT)
      assert.equal(rows[0].institute_name_raw, 'Indian Institute of Technology Bombay');
      assert.equal(rows[0].program_raw, 'Computer Science and Engineering (4 Years, Bachelor of Technology)');
      assert.equal(rows[0].quota, 'AI');
      assert.equal(rows[0].seat_type, 'OPEN');
      assert.equal(rows[0].gender_pool, 'Gender-Neutral');
      assert.equal(rows[0].opening_rank, 1);
      assert.equal(rows[0].closing_rank, 66);
      assert.equal(rows[0].rank_kind, 'JEE-Advanced');
      assert.equal(rows[0].rank_basis, 'common_rank');
      assert.equal(rows[0].is_preparatory, false);
      assert.equal(rows[0].year, 2026);
      assert.equal(rows[0].round, '1');

      // Row 2 (NIT)
      assert.equal(rows[1].institute_name_raw, 'National Institute of Technology Calicut');
      assert.equal(rows[1].quota, 'HS');
      assert.equal(rows[1].seat_type, 'OBC-NCL');
      assert.equal(rows[1].gender_pool, 'Female-only (including Supernumerary)');
      assert.equal(rows[1].rank_kind, 'JEE-Main-CRL');
      assert.equal(rows[1].rank_basis, 'category_rank');
      assert.equal(rows[1].is_preparatory, false);
    });

    it('handles preparatory ranks with P suffix by stripping P and setting flag', () => {
      const csv = `Institute,Academic Program Name,Quota,Seat Type,Gender,Opening Rank,Closing Rank
"Indian Institute of Technology Kharagpur","Chemical Engineering (4 Years, Bachelor of Technology)",AI,ST,Gender-Neutral,145P,210P`;

      const rows = parseJosaaCsv(csv, 2025, '6');
      assert.equal(rows.length, 1);
      assert.equal(rows[0].opening_rank, 145);
      assert.equal(rows[0].closing_rank, 210);
      assert.equal(rows[0].is_preparatory, true);
      assert.equal(rows[0].rank_kind, 'JEE-Advanced');
    });

    it('parses HTML table markup into normalized records', () => {
      const html = `
        <table id="ctl00_ContentPlaceHolder1_GridView1">
          <thead>
            <tr>
              <th>Institute</th>
              <th>Academic Program Name</th>
              <th>Quota</th>
              <th>Seat Type</th>
              <th>Gender</th>
              <th>Opening Rank</th>
              <th>Closing Rank</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Indian Institute of Technology Delhi</td>
              <td>Electrical Engineering (4 Years, Bachelor of Technology)</td>
              <td>AI</td>
              <td>EWS</td>
              <td>Gender-Neutral</td>
              <td>85</td>
              <td>310</td>
            </tr>
          </tbody>
        </table>
      `;

      const rows = parseJosaaHtml(html, 2024, '2');
      assert.equal(rows.length, 1);
      assert.equal(rows[0].institute_name_raw, 'Indian Institute of Technology Delhi');
      assert.equal(rows[0].opening_rank, 85);
      assert.equal(rows[0].closing_rank, 310);
      assert.equal(rows[0].rank_kind, 'JEE-Advanced');
      assert.equal(rows[0].rank_basis, 'category_rank');
      assert.equal(rows[0].is_preparatory, false);
    });

    it('handles mixed regular opening rank and preparatory closing rank without error', () => {
      const html = `
        <table>
          <thead>
            <tr>
              <th>Institute</th><th>Academic Program Name</th><th>Quota</th><th>Seat Type</th><th>Gender</th><th>Opening Rank</th><th>Closing Rank</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Indian Institute of Technology Hyderabad</td>
              <td>Engineering Science (4 Years, Bachelor of Technology)</td>
              <td>AI</td>
              <td>OPEN (PwD)</td>
              <td>Gender-Neutral</td>
              <td>315</td>
              <td>109P</td>
            </tr>
          </tbody>
        </table>
      `;
      const rows = parseJosaaHtml(html, 2026, '1');
      assert.equal(rows.length, 1);
      assert.equal(rows[0].opening_rank, 315);
      assert.equal(rows[0].closing_rank, 109);
      assert.equal(rows[0].is_preparatory, true);
      assert.equal(rows[0].rank_basis, null);
    });

    it('correctly maps rank_basis based strictly on official JoSAA footnote', () => {
      // 1. OPEN represents CRL
      assert.equal(determineRankBasis('OPEN'), 'common_rank');
      assert.equal(determineRankBasis('open'), 'common_rank');

      // 2. Reserved categories represent respective Category Ranks
      assert.equal(determineRankBasis('EWS'), 'category_rank');
      assert.equal(determineRankBasis('OBC-NCL'), 'category_rank');
      assert.equal(determineRankBasis('SC'), 'category_rank');
      assert.equal(determineRankBasis('ST'), 'category_rank');

      // 3. PwD seats represent PwD ranks within categories -> classified as null (unknown standard basis)
      assert.equal(determineRankBasis('OPEN (PwD)'), null);
      assert.equal(determineRankBasis('OPEN (PWD)'), null);
      assert.equal(determineRankBasis('EWS (PwD)'), null);
      assert.equal(determineRankBasis('OBC-NCL (PwD)'), null);
      assert.equal(determineRankBasis('SC (PwD)'), null);
      assert.equal(determineRankBasis('ST (PwD)'), null);

      // 4. Any unstated category returns null
      assert.equal(determineRankBasis('UNKNOWN'), null);
      assert.equal(determineRankBasis(''), null);
    });
  });

  describe('2. Programme Decomposition & Parsing', () => {
    it('decomposes standard B.Tech 4-Year programme', () => {
      const parsed = parseJosaaProgramString(
        'Computer Science and Engineering (4 Years, Bachelor of Technology)',
      );
      assert.equal(parsed.branch, 'Computer Science and Engineering');
      assert.equal(parsed.durationYears, 4);
      assert.equal(parsed.degree, 'B.Tech');
      assert.equal(parsed.degreeLevel, 'UG');
      assert.equal(parsed.isDualDegree, false);
    });

    it('decomposes Dual Degree 5-Year programme', () => {
      const parsed = parseJosaaProgramString(
        'Electrical Engineering with M.Tech. in Information and Communication Technology (5 Years, Bachelor and Master of Technology (Dual Degree))',
      );
      assert.equal(parsed.branch, 'Electrical Engineering with M.Tech. in Information and Communication Technology');
      assert.equal(parsed.durationYears, 5);
      assert.equal(parsed.degree, 'B.Tech + M.Tech');
      assert.equal(parsed.degreeLevel, 'PG_integrated');
      assert.equal(parsed.isDualDegree, true);
    });

    it('decomposes Architecture 5-Year programme', () => {
      const parsed = parseJosaaProgramString(
        'Architecture (5 Years, Bachelor of Architecture)',
      );
      assert.equal(parsed.branch, 'Architecture');
      assert.equal(parsed.durationYears, 5);
      assert.equal(parsed.degree, 'B.Arch');
      assert.equal(parsed.degreeLevel, 'UG');
      assert.equal(parsed.isDualDegree, false);
    });

    it('decomposes Integrated M.Sc 5-Year programme', () => {
      const parsed = parseJosaaProgramString(
        'Applied Geology (5 Years, Integrated Master of Science)',
      );
      assert.equal(parsed.branch, 'Applied Geology');
      assert.equal(parsed.durationYears, 5);
      assert.equal(parsed.degree, 'Integrated M.Sc.');
      assert.equal(parsed.degreeLevel, 'PG_integrated');
      assert.equal(parsed.isDualDegree, true);
    });
  });

  describe('3. Validation Enforcement', () => {
    it('throws validation error when opening_rank > closing_rank in input', () => {
      const invalidCsv = `Institute,Academic Program Name,Quota,Seat Type,Gender,Opening Rank,Closing Rank
"Indian Institute of Technology Bombay","Computer Science and Engineering (4 Years, Bachelor of Technology)",AI,OPEN,Gender-Neutral,500,100`;

      assert.throws(
        () => {
          parseJosaaCsv(invalidCsv, 2026, '1');
        },
        /Validation breach: opening rank \(500\) > closing rank \(100\)/,
      );
    });

    it('throws validation error when ranks are non-positive', () => {
      const invalidCsv = `Institute,Academic Program Name,Quota,Seat Type,Gender,Opening Rank,Closing Rank
"Indian Institute of Technology Bombay","Computer Science and Engineering (4 Years, Bachelor of Technology)",AI,OPEN,Gender-Neutral,0,100`;

      assert.throws(
        () => {
          parseJosaaCsv(invalidCsv, 2026, '1');
        },
        /Invalid rank value: "0"/,
      );
    });
  });

  describe('4. Remote Fetcher Safety Gating', () => {
    it('throws CfFetchDisabledError when CF_JOSAA_FETCH_ENABLED is false/unset', async () => {
      delete process.env.CF_JOSAA_FETCH_ENABLED;
      const fetcher = new JosaaFetcher();

      await assert.rejects(
        async () => {
          await fetcher.fetchRoundOrCr({ year: 2026, round: 1 });
        },
        (err: any) => {
          assert.equal(err.name, 'CfFetchDisabledError');
          assert.match(err.message, /CF_JOSAA_FETCH_ENABLED/);
          return true;
        },
      );
    });
  });

  describe('5. Deterministic Institute Normalization & Resolution Rules (Phase 2 Task 3)', () => {
    it('normalizes academic abbreviations and typos deterministically', () => {
      const { normalizeInstituteName } = require('../../services/college-finder/josaaInstituteResolver');
      
      // Sant Longowal engg/tech expansion
      const josaaLongowal = normalizeInstituteName('Sant Longowal Institute of Engineering and Technology');
      const aisheLongowal = normalizeInstituteName('Sant Longowal Institute of Engg. & Tech.');
      assert.equal(josaaLongowal, 'sant longowal institute of engineering and technology');
      assert.equal(aisheLongowal, 'sant longowal institute of engineering and technology');

      // SPA Vijayawada typo correction
      const spaJosaa = normalizeInstituteName('School of Planning & Architecture: Vijayawada');
      const spaAishe = normalizeInstituteName('School of Planning & Architecture Vijaywada');
      assert.ok(spaJosaa.includes('vijayawada'));
      assert.ok(spaAishe.includes('vijayawada'));

      // Central University of Haryana typo correction
      const haryanaAishe = normalizeInstituteName('Central University of Haryana, Mahendergarh');
      assert.ok(haryanaAishe.includes('mahendragarh'));
    });

    it('resolves SPA Bhopal, New Delhi, and Vijayawada uniquely by city token', async () => {
      const { normalizeInstituteName } = require('../../services/college-finder/josaaInstituteResolver');
      const spaBhopal = normalizeInstituteName('School of Planning & Architecture, Bhopal');
      const spaDelhi = normalizeInstituteName('School of Planning & Architecture, New Delhi');
      const spaVijay = normalizeInstituteName('School of Planning & Architecture: Vijayawada');

      assert.ok(spaBhopal.includes('bhopal'));
      assert.ok(spaDelhi.includes('new delhi'));
      assert.ok(spaVijay.includes('vijayawada'));
      assert.notEqual(spaBhopal, spaDelhi);
      assert.notEqual(spaBhopal, spaVijay);
    });
  });

  describe('6. Resolver Crosswalk Mutation Guard (Phase 2 Task 6)', () => {
    it('statically guarantees josaaInstituteResolver source never contains INSERT INTO cf_institute_codes', () => {
      const fs = require('fs');
      const path = require('path');
      const resolverPath = path.resolve(__dirname, '../../services/college-finder/josaaInstituteResolver.ts');
      const source = fs.readFileSync(resolverPath, 'utf8');

      // Assert zero mutation statements targeting cf_institute_codes exist in resolver
      const insertMatch = /INSERT\s+INTO\s+cf_institute_codes/i.test(source);
      const updateMatch = /UPDATE\s+cf_institute_codes/i.test(source);
      const deleteMatch = /DELETE\s+FROM\s+cf_institute_codes/i.test(source);

      assert.equal(insertMatch, false, 'josaaInstituteResolver must NEVER write to cf_institute_codes via INSERT');
      assert.equal(updateMatch, false, 'josaaInstituteResolver must NEVER write to cf_institute_codes via UPDATE');
      assert.equal(deleteMatch, false, 'josaaInstituteResolver must NEVER delete from cf_institute_codes');
    });

    it('runtime mock spy confirms resolveJosaaInstitute never issues write queries to cf_institute_codes', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');
      clearResolutionCache();

      const executedQueries: string[] = [];
      const mockSeq: any = {
        query: async (sqlText: string, _options?: any) => {
          executedQueries.push(sqlText);
          // Return empty results for crosswalk or mock match
          if (sqlText.includes('FROM cf_institute_codes')) {
            return [];
          }
          if (sqlText.includes('FROM cf_colleges')) {
            return [
              {
                id: '11111111-2222-3333-4444-555555555555',
                name: 'Indian Institute of Technology Bombay',
                name_normalized: 'indian institute of technology bombay',
                state: 'maharashtra',
                district: 'mumbai suburban',
                city: 'mumbai',
                sim: 0.95,
              },
            ];
          }
          if (sqlText.includes('INSERT INTO cf_match_candidates')) {
            return [];
          }
          return [];
        },
      };

      // Test resolution for IIT, NIT, IIIT, and GFTI
      await resolveJosaaInstitute('Indian Institute of Technology Bombay', mockSeq);
      await resolveJosaaInstitute('National Institute of Technology Calicut', mockSeq);
      await resolveJosaaInstitute('Indian Institute of Information Technology Allahabad', mockSeq);
      await resolveJosaaInstitute('Assam University, Silchar', mockSeq);

      // Verify that out of all executed queries, none touch cf_institute_codes with a write command
      const writeQueriesToCrosswalk = executedQueries.filter((sql) => {
        const lower = sql.toLowerCase();
        return (
          (lower.includes('insert') || lower.includes('update') || lower.includes('delete') || lower.includes('upsert')) &&
          lower.includes('cf_institute_codes')
        );
      });

      assert.equal(
        writeQueriesToCrosswalk.length,
        0,
        `Expected 0 write queries to cf_institute_codes, but intercepted: ${JSON.stringify(writeQueriesToCrosswalk)}`,
      );
    });

    it('rejects false exact_name match between "School of Engineering, Tezpur University, Napaam, Tezpur" and "School of Engineering, RK University, Rajkot"', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');
      clearResolutionCache();

      const mockSeq: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges')) {
            return [
              {
                id: 'd4819914-419e-4acf-801e-5587050dc7d5',
                name: 'School of Engineering, RK University, Rajkot',
                name_normalized: 'school of engineering rk university rajkot',
                state: 'gujarat',
                district: 'Rajkot',
                city: null,
                sim: 0.589,
              },
            ];
          }
          return [];
        },
      };

      const res = await resolveJosaaInstitute('School of Engineering, Tezpur University, Napaam, Tezpur', mockSeq);
      assert.equal(res.isResolved, false, 'Tezpur University must NOT resolve to RK University Rajkot');
      assert.equal(res.collegeId, null);
    });

    it('rejects NIT campus_keyword substring collision with Sine International Institute of Technology,Jaipur', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');
      clearResolutionCache();

      const mockSeq: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges') && sqlText.includes('national institute of technology')) {
            return [
              { id: 'bad-sine', name: 'Sine International Institute of Technology,Jaipur', name_normalized: 'sine international institute of technology jaipur', state: 'rajasthan', district: 'Jaipur', city: null },
              { id: 'good-mnit', name: 'Malviya National Institute of Technology, Jaipur', name_normalized: 'malviya national institute of technology jaipur', state: 'rajasthan', district: 'Jaipur', city: null },
            ];
          }
          return [];
        },
      };

      const res = await resolveJosaaInstitute('Malaviya National Institute of Technology Jaipur', mockSeq);
      assert.equal(res.isResolved, true);
      assert.equal(res.collegeId, 'good-mnit');
      assert.equal(res.collegeName, 'Malviya National Institute of Technology, Jaipur');
    });

    it('rejects IIIT campus_keyword collisions (IIITM EDUCATION INDIA, NIELIT Agartala, Vadodara Diu)', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');

      clearResolutionCache();
      const seqGwalior: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges') && sqlText.includes('information technology')) {
            return [
              { id: 'bad-iiitm-edu', name: 'IIITM EDUCATION INDIA', name_normalized: 'iiitm education india', state: 'madhya pradesh', district: 'Gwalior', city: null },
              { id: 'good-iiitm', name: 'Atal Bihari Vajpayee Indian Institute of Information Technology and Management, Gwalior', name_normalized: 'atal bihari vajpayee indian institute of information technology and management gwalior', state: 'madhya pradesh', district: 'Gwalior', city: null },
            ];
          }
          return [];
        },
      };
      const resGwalior = await resolveJosaaInstitute('Atal Bihari Vajpayee Indian Institute of Information Technology & Management Gwalior', seqGwalior);
      assert.equal(resGwalior.collegeId, 'good-iiitm');

      clearResolutionCache();
      const seqVadodara: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges') && sqlText.includes('information technology')) {
            return [
              { id: 'bad-diu', name: 'INDIAN INSTITUTE OF INFORMATION TECHNOLOGY VADODARA INTERNATIONAL CAMPUS DIU', name_normalized: 'indian institute of information technology vadodara international campus diu', state: 'daman', district: 'Diu', city: null },
              { id: 'good-vadodara', name: 'Indian Institute of Information Technology, Vadodara', name_normalized: 'indian institute of information technology vadodara', state: 'gujarat', district: 'Vadodara', city: null },
            ];
          }
          return [];
        },
      };
      const resVad = await resolveJosaaInstitute('Indian Institute of Information Technology(IIIT), Vadodara, Gujrat', seqVadodara);
      assert.equal(resVad.collegeId, 'good-vadodara');

      clearResolutionCache();
      const seqAgartala: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges') && sqlText.includes('information technology')) {
            return [
              { id: 'bad-nielit', name: 'NATIONAL INSTITUTE OF ELECTRONICS AND INFORMATION TECHNOLOGY, AGARTALA', name_normalized: 'national institute of electronics and information technology agartala', state: 'tripura', district: 'West Tripura', city: null },
            ];
          }
          return [];
        },
      };
      const resAg = await resolveJosaaInstitute('Indian Institute of Information Technology, Agartala', seqAgartala);
      assert.notEqual(resAg.collegeId, 'bad-nielit');
    });

    it('rejects Rule 3 off-campus colon clause (ICT Mumbai: Odisha Campus -> ICT Mumbai) and Rule 4 cross-city trgm match', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');

      clearResolutionCache();
      const seqIct: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges')) {
            return [
              { id: 'ict-mumbai', name: 'Institute of Chemical Technology, Mumbai', name_normalized: 'institute of chemical technology mumbai', state: 'maharashtra', district: 'Mumbai', city: null, sim: 0.72 },
            ];
          }
          return [];
        },
      };
      const resIct = await resolveJosaaInstitute('Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus, Bhubaneswar', seqIct);
      assert.equal(resIct.isResolved, false, 'Odisha Bhubaneswar off-campus must NOT resolve to ICT Mumbai');
      assert.equal(resIct.collegeId, null);

      clearResolutionCache();
      const seqNielit: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges') && sqlText.includes('AS sim')) {
            return [
              { id: 'nielit-ajmer', name: 'NATIONAL INSTITUTE OF ELECTRONICS AND INFORMATION TECHNOLOGY, AJMER', state: 'rajasthan', district: 'Kekri', city: null, sim: 0.91 },
            ];
          }
          return [];
        },
      };
      const resNielit = await resolveJosaaInstitute('National Institute of Electronics and Information Technology, Calicut', seqNielit);
      assert.equal(resNielit.isResolved, false, 'Rule 4 trgm_similarity must reject high prefix score when city/state conflicts');
    });

    it('rejects BIT Patna/Deoghar off-campus -> BIT Mesra Ranchi and keeps NIFTEM Haryana separate from NIFTEM Thanjavur', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');

      clearResolutionCache();
      const seqBit: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges')) {
            return [
              {
                id: '89c5d575-cd52-4d66-ab54-4e1400545434',
                name: 'Birla Institute of Technology, Ranchi',
                name_normalized: 'birla institute of technology ranchi',
                state: 'jharkhand',
                district: 'Ranchi',
                city: null,
                sim: 0.72,
              },
            ];
          }
          return [];
        },
      };
      const resPatna = await resolveJosaaInstitute('Birla Institute of Technology, Patna Off-Campus', seqBit);
      assert.equal(resPatna.isResolved, false, 'BIT Patna Off-Campus must NOT contaminate BIT Ranchi');
      const resDeoghar = await resolveJosaaInstitute('Birla Institute of Technology, Deoghar Off-Campus', seqBit);
      assert.equal(resDeoghar.isResolved, false, 'BIT Deoghar Off-Campus must NOT contaminate BIT Ranchi');

      clearResolutionCache();
      const seqNiftem: any = {
        query: async (sqlText: string) => {
          if (sqlText.includes('FROM cf_colleges')) {
            return [
              {
                id: '4f781f44-88ae-410b-b314-81e80e2deb1f',
                name: 'NATIONAL INSTITUTE OF FOOD TECHNOLOGY ENTREPRENEURSHIP AND MANAGEMENT',
                name_normalized: 'national institute of food technology entrepreneurship and management',
                state: 'haryana',
                district: 'Sonipat',
                city: null,
                sim: 0.90,
              },
              {
                id: '5a38345b-eed6-4d6c-b804-96bb6bf25447',
                name: 'NATIONAL INSTITUTE OF FOOD TECHNOLOGY, ENTREPRENEURSHIP AND MANAGEMENT -THANJAVUR',
                name_normalized: 'national institute of food technology entrepreneurship and management thanjavur',
                state: 'tamil nadu',
                district: 'Thanjavur',
                city: null,
                sim: 0.91,
              },
            ];
          }
          return [];
        },
      };
      const resThanjavur2022 = await resolveJosaaInstitute(
        'National Institute of Food Technology, Entrepreneurship and Management (NIFTEM) - Thanjavur',
        seqNiftem,
      );
      if (resThanjavur2022.isResolved) {
        assert.notEqual(
          resThanjavur2022.collegeId,
          '4f781f44-88ae-410b-b314-81e80e2deb1f',
          'NIFTEM Thanjavur 2022 must NEVER resolve to NIFTEM Haryana/Kundli',
        );
      }
    });

    it('resolves each of the 8 C8-approved JoSAA names strictly to its target college_id and keeps the 6 gap institutions unresolved', async () => {
      const { resolveJosaaInstitute, clearResolutionCache } = require('../../services/college-finder/josaaInstituteResolver');
      const { normalizeInstitutionName } = require('../../models/college-finder/institutionNameMatcher');

      const approvedTargets: Array<{ raw: string; id: string; name: string }> = [
        {
          raw: 'School of Engineering, Tezpur University, Napaam, Tezpur',
          id: 'ed81966d-9cf0-48e8-a97c-2f12eb80f47a',
          name: 'TEZPUR UNIVERSITY',
        },
        {
          raw: 'School of Studies of Engineering and Technology, Guru Ghasidas Vishwavidyalaya, Bilaspur',
          id: '0f72a74d-6406-4de4-91f9-7a8f370fc1e1',
          name: 'GURU GHASIDAS VISHWAVIDYALAYA, BILASPUR',
        },
        {
          raw: 'Institute of Technology, Guru Ghasidas Vishwavidyalaya (A Central University), Bilaspur, (C.G.)',
          id: '0f72a74d-6406-4de4-91f9-7a8f370fc1e1',
          name: 'GURU GHASIDAS VISHWAVIDYALAYA, BILASPUR',
        },
        {
          raw: 'Institute of Engineering and Technology, Dr. H. S. Gour University. Sagar (A Central University)',
          id: '53ed8fbc-f7c3-4b79-b748-d5053f837a96',
          name: 'Dr. H. S. Gour Vishwavidyalaya, Sagar',
        },
        {
          raw: 'International Institute of Information Technology, Naya Raipur',
          id: 'db46e8a3-a8fe-46b8-9c11-e2645097a8cc',
          name: 'Dr. Shyama Prasad Mukherjee International Institute of Information Technology, Naya Raipur',
        },
        {
          raw: 'J.K. Institute of Applied Physics & Technology, Department of Electronics & Communication, University of Allahabad- Allahabad',
          id: 'fd0b6913-b35b-45e4-9e9a-0c9520b77d56',
          name: 'ALLAHABAD UNIVERSITY, ALLAHABAD',
        },
        {
          raw: 'CU Jharkhand',
          id: '3f108f60-277c-467e-a0b6-ac4f08b746f1',
          name: 'CENTRAL UNIVERSITY OF JHARKHAND, RANCHI',
        },
        {
          raw: 'Shri G. S. Institute of Technology and Science Indore',
          id: '76bba612-1eb8-4af4-bc52-915c12c781ff',
          name: 'Shri G. S. Institute of Technology & Science, 23,Park Road, Indore - 452003',
        },
      ];

      const crosswalkByCode = new Map(
        approvedTargets.map((t) => [normalizeInstitutionName(t.raw), t]),
      );

      const seqApproved: any = {
        query: async (sqlText: string, opts: any) => {
          const reps = opts?.replacements || {};
          if (sqlText.includes('FROM cf_institute_codes')) {
            const hit = crosswalkByCode.get(reps.code) || approvedTargets.find((t) => t.raw.trim().toLowerCase() === reps.raw);
            return hit ? [{ college_id: hit.id, college_name: hit.name, match_confidence: 1.0, match_method: 'manual_approval' }] : [];
          }
          if (sqlText.includes('FROM cf_colleges')) {
            if (reps.normName && reps.normName.includes('bit') || String(reps.normName || '').includes('birla institute of technology')) {
              return [
                {
                  id: '89c5d575-cd52-4d66-ab54-4e1400545434',
                  name: 'Birla Institute of Technology, Ranchi',
                  name_normalized: 'birla institute of technology ranchi',
                  state: 'jharkhand',
                  district: 'Ranchi',
                  city: null,
                  sim: 0.78,
                },
              ];
            }
            if (String(reps.normName || '').includes('chemical technology')) {
              return [
                {
                  id: '14d5f0bb-6299-4e6d-9216-7eb37fdb0dc1',
                  name: 'Institute of Chemical Technology, Mumbai',
                  name_normalized: 'institute of chemical technology mumbai',
                  state: 'maharashtra',
                  district: 'Mumbai',
                  city: null,
                  sim: 0.72,
                },
              ];
            }
            if (String(reps.normName || '').includes('electronics and information technology')) {
              return [
                {
                  id: 'b76a1a24-ad07-4c70-8094-69722818ba8f',
                  name: 'NATIONAL INSTITUTE OF ELECTRONICS AND INFORMATION TECHNOLOGY, AJMER',
                  name_normalized: 'national institute of electronics and information technology ajmer',
                  state: 'rajasthan',
                  district: 'Kekri',
                  city: null,
                  sim: 0.91,
                },
              ];
            }
            return [];
          }
          return [];
        },
      };

      for (const target of approvedTargets) {
        clearResolutionCache();
        const res = await resolveJosaaInstitute(target.raw, seqApproved);
        assert.equal(res.isResolved, true, `Expected ${target.raw} to resolve`);
        assert.equal(res.collegeId, target.id, `Expected ${target.raw} -> ${target.id}`);
        assert.equal(res.matchMethod, 'crosswalk');
      }

      const mustStayUnresolved = [
        'Birla Institute of Technology, Patna Off-Campus',
        'Birla Institute of Technology, Deoghar Off-Campus',
        'National Institute of Electronics and Information Technology, Patna (Bihar)',
        'National Institute of Electronics and Information Technology, Calicut',
        'National Institute of Electronics and Information Technology, Kohima',
        'Institute of Chemical Technology, Mumbai: Indian Oil Odisha Campus, Bhubaneswar',
      ];
      for (const gapRaw of mustStayUnresolved) {
        clearResolutionCache();
        const res = await resolveJosaaInstitute(gapRaw, seqApproved);
        assert.equal(res.isResolved, false, `${gapRaw} MUST remain unresolved`);
        assert.equal(res.collegeId, null, `${gapRaw} MUST NOT link to any collegeId`);
      }
    });
  });
});
