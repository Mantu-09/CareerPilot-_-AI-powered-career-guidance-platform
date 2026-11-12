import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';
import { matchInstitution, normalizeInstitutionName } from '../../src/models/college-finder/institutionNameMatcher';

async function main() {
  await assertAllowedDb('debugIitMatching');

  const testCases = [
    { name: 'Indian Institute of Technology Gandhinagar', city: 'Gandhinagar', state: 'Gujarat' },
    { name: 'Indian Institute of Technology Patna', city: 'Patna', state: 'Bihar' },
    { name: 'Indian Institute of Technology Ropar', city: 'Rupnagar', state: 'Punjab' },
    { name: 'Indian Institute of Technology Bhilai', city: 'Durg', state: 'Chhattisgarh' }
  ];

  for (const tc of testCases) {
    console.log(`\n======================================================`);
    console.log(`Analyzing: "${tc.name}" (${tc.city}, ${tc.state})`);
    console.log(`Normalized Source: "${normalizeInstitutionName(tc.name)}"`);

    const result = await matchInstitution(sequelize, {
      name: tc.name,
      city: tc.city,
      state: tc.state,
      category: 'engineering'
    });

    console.log(`Match Status: ${result.status}`);
    console.log(`Confidence Score: ${result.score}`);
    console.log(`Reason: ${result.reason || 'N/A'}`);
    if (result.college) {
      console.log(`Top Matched College:`);
      console.log(`  Name: "${result.college.name}"`);
      console.log(`  AISHE: ${result.college.aisheCode}`);
      console.log(`  Normalized: "${result.college.nameNormalized}"`);
      console.log(`  District: "${result.college.district}", State: "${result.college.state}"`);
      console.log(`  Base Score: ${result.college.baseScore}, Final Score: ${result.college.finalScore}`);
      console.log(`  Bonus Details:`, result.college.bonusDetails);
    }

    if (result.candidates.length > 1) {
      console.log(`Runner-Up Candidate:`);
      const runnerUp = result.candidates[1];
      console.log(`  Name: "${runnerUp.name}"`);
      console.log(`  AISHE: ${runnerUp.aisheCode}`);
      console.log(`  Final Score: ${runnerUp.finalScore}`);
      console.log(`  Margin: ${(result.college?.finalScore || 0) - runnerUp.finalScore}`);
    } else {
      console.log(`No runner-up candidate.`);
    }
  }

  await sequelize.close();
}

main().catch(console.error);
