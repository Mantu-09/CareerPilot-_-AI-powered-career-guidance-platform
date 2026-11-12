import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('printCurrentCrosswalkTable');

  const query = `
    SELECT 
      ic.code,
      ic.name_in_source,
      ic.college_id,
      c.aishe_code,
      c.name AS college_name,
      c.state,
      c.district,
      ic.match_method,
      ic.match_confidence
    FROM cf_institute_codes ic
    LEFT JOIN cf_colleges c ON c.id = ic.college_id
    WHERE ic.scheme = 'JOSAA'
    ORDER BY c.name, ic.name_in_source;
  `;

  const [rows]: any = await sequelize.query(query);
  console.log(`CURRENT cf_institute_codes COUNT (scheme='JOSAA'): ${rows.length}\n`);

  console.table(
    rows.map((r: any, idx: number) => ({
      '#': idx + 1,
      'JoSAA Source Name': r.name_in_source?.slice(0, 40),
      'College Name': r.college_name?.slice(0, 35),
      AISHE: r.aishe_code,
      State: r.state,
      District: r.district,
      Method: r.match_method,
      Confidence: r.match_confidence,
    }))
  );

  await sequelize.close();
}

main().catch(console.error);
