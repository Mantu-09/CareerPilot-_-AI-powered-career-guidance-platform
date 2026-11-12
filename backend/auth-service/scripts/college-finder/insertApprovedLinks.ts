import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('insertApprovedLinks');

  const approvedIds = [
    'c74250c5-40fc-4073-b0dd-06f9fb2c178b', // IITRAM Ahmedabad
    '4ea01f28-1eab-4b03-b39c-34f769ff39ad', // IIHT Salem
    '9a566b6c-c4f1-4db1-8366-ccb7616755d6', // IIHT Varanasi
  ];

  console.log('🔍 1. Verifying approved college IDs against live cf_colleges:');
  const [colleges]: any = await sequelize.query(`
    SELECT id, aishe_code, name, state, district
    FROM cf_colleges
    WHERE id IN (:approvedIds)
    ORDER BY name;
  `, { replacements: { approvedIds } });

  console.table(colleges);

  console.log('\n📥 2. Inserting verified crosswalk links into cf_institute_codes (scheme = JOSAA):');

  // Exact names as they appear in JoSAA source files:
  const linksToInsert = [
    {
      collegeId: 'c74250c5-40fc-4073-b0dd-06f9fb2c178b',
      code: 'institute of infrastructure technology research and management ahmedabad',
      nameInSource: 'Institute of Infrastructure, Technology, Research and Management-Ahmedabad',
      method: 'manual_approval',
    },
    {
      collegeId: '4ea01f28-1eab-4b03-b39c-34f769ff39ad',
      code: 'indian institute of handloom technology salem',
      nameInSource: 'Indian Institute of Handloom Technology, Salem',
      method: 'manual_approval',
    },
    {
      collegeId: '9a566b6c-c4f1-4db1-8366-ccb7616755d6',
      code: 'indian institute of handloom technology varanasi',
      nameInSource: 'Indian Institute of Handloom Technology, Varanasi',
      method: 'manual_approval',
    },
  ];

  for (const link of linksToInsert) {
    await execStatement(
      sequelize,
      `INSERT INTO cf_institute_codes (college_id, scheme, code, name_in_source, match_method, match_confidence, created_at, updated_at)
       VALUES (:collegeId, 'JOSAA', :code, :nameInSource, :method, 1.0, NOW(), NOW())
       ON CONFLICT (scheme, code) 
       DO UPDATE SET college_id = EXCLUDED.college_id, match_method = EXCLUDED.match_method, match_confidence = 1.0, updated_at = NOW();`,
      link
    );
    console.log(`  ✅ Inserted/Updated: ${link.nameInSource} -> ${link.collegeId}`);
  }

  console.log('\n🔍 3. Verifying inserted rows in cf_institute_codes:');
  const [insertedRows]: any = await sequelize.query(`
    SELECT ic.code, ic.name_in_source, ic.college_id, c.aishe_code, c.name, c.state, c.district, ic.match_method
    FROM cf_institute_codes ic
    JOIN cf_colleges c ON c.id = ic.college_id
    WHERE ic.scheme = 'JOSAA' AND ic.college_id IN (:approvedIds);
  `, { replacements: { approvedIds } });

  console.table(insertedRows);

  await sequelize.close();
}

main().catch(console.error);
