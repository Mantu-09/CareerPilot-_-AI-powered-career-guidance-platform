import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  try {
    await assertAllowedDb('Database Safety Check');
    console.log('Guard Check: PASSED');
  } catch (err: any) {
    console.log('Guard Check: REFUSED');
    console.error(err.message);
    process.exit(2);
  }
}

main();
