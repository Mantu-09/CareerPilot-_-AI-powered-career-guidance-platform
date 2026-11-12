import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

interface ApprovedLinkDef {
  josaaName: string;
  expectedState: string;
  collegeId: string;
  aisheCode: string;
}

const APPROVED_LINKS: ApprovedLinkDef[] = [
  {
    josaaName: 'National Institute of Electronics and Information Technology, Aurangabad (Maharashtra)',
    expectedState: 'maharashtra',
    collegeId: 'dfeeb440-4273-46af-b0e2-fa5e0f807a46',
    aisheCode: 'C-34391',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Ropar (Punjab)',
    expectedState: 'punjab',
    collegeId: '372be314-c15f-4cfb-9a0a-0dea8fcd80a6',
    aisheCode: 'C-70709',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Ajmer (Rajasthan)',
    expectedState: 'rajasthan',
    collegeId: 'b76a1a24-ad07-4c70-8094-69722818ba8f',
    aisheCode: 'C-71846',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Gorakhpur (UP)',
    expectedState: 'uttar pradesh',
    collegeId: '60fc24d7-595d-4fde-9234-cda355a1eec6',
    aisheCode: 'C-49299',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Agartala',
    expectedState: 'tripura',
    collegeId: 'a3109304-d1a2-4c92-9f09-aae65c819567',
    aisheCode: 'C-47426',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Aizawl',
    expectedState: 'mizoram',
    collegeId: '3dda524b-e851-4a0e-b2a0-6ebfdb722ce9',
    aisheCode: 'C-8301',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Imphal',
    expectedState: 'manipur',
    collegeId: '8ec300db-1f40-456d-aa7b-f7a4efcebdda',
    aisheCode: 'C-9377',
  },
  {
    josaaName: 'National Institute of Electronics and Information Technology, Srinagar',
    expectedState: 'jammu and kashmir',
    collegeId: 'e67f9c51-b7f0-42d9-aaf7-1314dbbafa75',
    aisheCode: 'C-21430',
  },
  {
    josaaName: 'Ghani Khan Choudhary Institute of Engineering and Technology, Malda, West Bengal',
    expectedState: 'west bengal',
    collegeId: '9355e3c3-a1ca-4a31-8378-ca5888499add',
    aisheCode: 'S-14559',
  },
  {
    josaaName: 'Central institute of Technology Kokrajar, Assam',
    expectedState: 'assam',
    collegeId: '00d767c8-8687-497b-8ba6-12164ca450db',
    aisheCode: 'U-1067',
  },
  {
    josaaName: 'Chhattisgarh Swami Vivekanada Technical University, Bhilai (CSVTU Bhilai)',
    expectedState: 'chhattisgarh',
    collegeId: '640f7ec0-4ab3-4f84-ad9c-afdc80d7e1e0',
    aisheCode: 'U-0083',
  },
  {
    josaaName: 'Islamic University of Science and Technology, Kashmir',
    expectedState: 'jammu and kashmir',
    collegeId: '2107d778-049a-45d6-bf50-3f5de7a4910a',
    aisheCode: 'U-0194',
  },
  {
    josaaName: 'National Institute of Food Technology Entrepreneurship and Management, Kundli',
    expectedState: 'haryana',
    collegeId: '4f781f44-88ae-410b-b314-81e80e2deb1f',
    aisheCode: 'U-0989',
  },
];

async function main() {
  await assertAllowedDb('insertUserApprovedLinks');

  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('🏛️ INSERTING APPROVED JOSAA LINKS WITH STATE VALIDATION');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  // Verify NIFTEM Kundli vs NIFTEM Thanjavur IDs
  const [thanjavurRows]: any = await sequelize.query(`
    SELECT id, aishe_code, name, state FROM cf_colleges WHERE aishe_code = 'U-1317';
  `);
  const thanjavurId = thanjavurRows[0]?.id;
  const kundliId = '4f781f44-88ae-410b-b314-81e80e2deb1f';
  console.log(`Checking NIFTEM IDs:`);
  console.log(`  Kundli ID   : ${kundliId} (AISHE U-0989, Haryana)`);
  console.log(`  Thanjavur ID: ${thanjavurId} (AISHE U-1317, Tamil Nadu)`);
  if (kundliId === thanjavurId) {
    throw new Error('FATAL: Kundli ID equals Thanjavur ID! Aborting.');
  }
  console.log(`  ✅ Confirmed: NIFTEM Kundli and NIFTEM Thanjavur are two distinct colleges.\n`);

  const insertedRecords: any[] = [];

  for (const item of APPROVED_LINKS) {
    // 1. Fetch live row from cf_colleges
    const [rows]: any = await sequelize.query(`
      SELECT id, aishe_code, name, state, district
      FROM cf_colleges
      WHERE id = :id;
    `, { replacements: { id: item.collegeId } });

    if (rows.length === 0) {
      throw new Error(`College ID ${item.collegeId} not found in cf_colleges!`);
    }

    const col = rows[0];

    // 2. State validation guard
    if (col.state.toLowerCase() !== item.expectedState.toLowerCase()) {
      throw new Error(
        `STATE MISMATCH for "${item.josaaName}": Expected "${item.expectedState}", but live DB row has "${col.state}". ABORTING.`
      );
    }

    // 3. Normalised code for crosswalk
    const normCode = item.josaaName
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // 4. Insert into cf_institute_codes
    await sequelize.query(`
      INSERT INTO cf_institute_codes (
        college_id,
        scheme,
        code,
        name_in_source,
        match_method,
        match_confidence
      ) VALUES (
        :collegeId,
        'JOSAA',
        :code,
        :nameInSource,
        'manual_approval',
        1.000
      )
      ON CONFLICT (scheme, code) 
      DO UPDATE SET
        college_id = EXCLUDED.college_id,
        match_method = 'manual_approval',
        match_confidence = 1.000,
        updated_at = NOW();
    `, {
      replacements: {
        collegeId: col.id,
        code: normCode,
        nameInSource: item.josaaName,
      },
    });

    insertedRecords.push({
      ID: col.id,
      AISHE: col.aishe_code,
      'College Name': col.name.slice(0, 45),
      State: col.state,
      District: col.district,
      'JoSAA Source Name': item.josaaName.slice(0, 45),
    });
  }

  console.log(`✅ Successfully inserted / verified ${insertedRecords.length} approved links in cf_institute_codes:\n`);
  console.table(insertedRecords);

  const [totalJosaa]: any = await sequelize.query(`
    SELECT count(*)::int as total_rows, count(DISTINCT college_id)::int as unique_colleges
    FROM cf_institute_codes
    WHERE scheme = 'JOSAA';
  `);
  console.log('\nUpdated cf_institute_codes JOSAA summary:');
  console.table(totalJosaa);

  await sequelize.close();
}

main().catch(console.error);
