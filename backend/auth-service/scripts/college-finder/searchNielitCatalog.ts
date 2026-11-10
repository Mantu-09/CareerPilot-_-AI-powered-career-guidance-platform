import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('searchNielitCatalog');

  const nielits = [
    {
      sourceName: 'National Institute of Electronics and Information Technology, Aurangabad (Maharashtra)',
      state: 'maharashtra',
      districts: ['aurangabad', 'chhatrapati sambhajinagar'],
      years: '2025, 2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Ropar (Punjab)',
      state: 'punjab',
      districts: ['rupnagar', 'ropar'],
      years: '2025, 2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Patna (Bihar)',
      state: 'bihar',
      districts: ['patna'],
      years: '2025, 2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Ajmer (Rajasthan)',
      state: 'rajasthan',
      districts: ['ajmer', 'kekri'],
      years: '2025, 2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Gorakhpur (UP)',
      state: 'uttar pradesh',
      districts: ['gorakhpur'],
      years: '2025, 2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Agartala',
      state: 'tripura',
      districts: ['west tripura', 'agartala'],
      years: '2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Aizawl',
      state: 'mizoram',
      districts: ['aizawl'],
      years: '2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Imphal',
      state: 'manipur',
      districts: ['imphal west', 'imphal east', 'imphal'],
      years: '2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Calicut',
      state: 'kerala',
      districts: ['kozhikode', 'calicut'],
      years: '2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Kohima',
      state: 'nagaland',
      districts: ['kohima'],
      years: '2026',
    },
    {
      sourceName: 'National Institute of Electronics and Information Technology, Srinagar',
      state: 'jammu and kashmir',
      districts: ['srinagar', 'badgam', 'budgam'],
      years: '2026',
    },
  ];

  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('🏛️ NIELIT Catalog Search by State & District in AISHE (cf_colleges)');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  const results: any[] = [];

  for (const item of nielits) {
    const [rows]: any = await sequelize.query(`
      SELECT id, aishe_code, name, state, district
      FROM cf_colleges
      WHERE (
        name ILIKE '%NIELIT%' 
        OR name ILIKE '%National Institute of Electronics%'
        OR name ILIKE '%DOEACC%'
      )
      AND LOWER(state) = :state
      LIMIT 5;
    `, { replacements: { state: item.state } });

    if (rows.length > 0) {
      rows.forEach((r: any) => {
        results.push({
          'JoSAA Source Name': item.sourceName.slice(0, 45),
          Years: item.years,
          Status: 'FOUND',
          ID: r.id,
          AISHE: r.aishe_code,
          'Catalog College Name': r.name.slice(0, 45),
          State: r.state,
          District: r.district,
        });
      });
    } else {
      // Check if any record in that state/district exists matching electronics
      results.push({
        'JoSAA Source Name': item.sourceName.slice(0, 45),
        Years: item.years,
        Status: 'not found',
        ID: '-',
        AISHE: '-',
        'Catalog College Name': 'No matching NIELIT record in AISHE for state',
        State: item.state,
        District: item.districts.join('/'),
      });
    }
  }

  console.table(results);

  // Also check non-JoSAA NIELIT mentions: Ranchi, Itanagar, Shillong
  console.log('\n🔍 Checking Ranchi, Itanagar, Shillong in cf_colleges:');
  const [extra]: any = await sequelize.query(`
    SELECT id, aishe_code, name, state, district
    FROM cf_colleges
    WHERE (name ILIKE '%NIELIT%' OR name ILIKE '%National Institute of Electronics%')
      AND (
        district ILIKE '%ranchi%' OR district ILIKE '%papum pare%' OR district ILIKE '%khasi%'
        OR name ILIKE '%ranchi%' OR name ILIKE '%itanagar%' OR name ILIKE '%shillong%'
      );
  `);
  console.log('NIELIT records in Ranchi, Itanagar, Shillong:', extra.length === 0 ? 'None found in AISHE' : extra);

  await sequelize.close();
}

main().catch(console.error);
