import { Client } from 'pg';

async function main() {
  const client = new Client({
    host: '127.0.0.1',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'carrierpilot_dev'
  });
  await client.connect();

  console.log('=== STEP 1: Update cf_sources with official portal URLs ===');
  const sourceUpdates = [
    { id: '2d45dfbb-ce17-46ac-b948-c5356aed96c2', url: 'https://consortiumofnlus.ac.in' },
    { id: '4274d338-9018-4628-9fd7-1e071b63dab9', url: 'https://admission.uod.ac.in' },
    { id: '6f8ee916-ed5d-4da4-afaa-f27543bace18', url: 'https://nationallawuniversitydelhi.in' },
    { id: '0f7540ec-5cea-4c23-a51d-077f5aa02449', url: 'https://cetonline.karnataka.gov.in/kea/' },
    { id: '9d0e3692-9700-4fef-96e6-69b8a8f950b5', url: 'https://cetonline.karnataka.gov.in/kea/' },
    { id: '09514c27-de90-4b06-bf06-b03e2b7d3ef7', url: 'https://cetcell.mahacet.org' },
    { id: 'd25b4a8f-a3d9-42b6-8768-39e4379a5524', url: 'https://cetcell.mahacet.org' },
    { id: '6fac8bea-7418-456a-94e9-32dd7b797737', url: 'https://tnmedicalselection.net' },
    { id: 'ddc66117-c7aa-4f41-b44f-60408d6cc818', url: 'https://www.tneaonline.org' },
    { id: 'b801870d-0ee8-4f81-a549-73d2935c56df', url: 'https://uptac.admissions.nic.in' },
    { id: 'b2d5a55c-ce96-49f6-b5c2-374517b9d311', url: 'https://wbjeeb.nic.in' }
  ];

  for (const s of sourceUpdates) {
    await client.query(`
      UPDATE cf_sources 
      SET source_url = $1, base_url = $1, retrieved_at = COALESCE(retrieved_at, '2026-11-10 10:00:00+00')
      WHERE id = $2;
    `, [s.url, s.id]);
  }
  console.log(`Updated ${sourceUpdates.length} sources with official URLs.`);

  console.log('\n=== STEP 2: Link 96 cutoffs to their corresponding cf_import_runs ===');

  // Map each file to its latest completed import_run_id
  const fileToRunRes = await client.query(`
    SELECT DISTINCT ON (file_name) file_name, id as import_run_id
    FROM cf_import_runs
    WHERE source_type = 'csv_cutoffs' AND status = 'completed' AND inserted > 0
    ORDER BY file_name, started_at DESC;
  `);

  const runMap = new Map<string, string>();
  for (const r of fileToRunRes.rows) {
    runMap.set(r.file_name, r.import_run_id);
  }
  console.log('Discovered import runs for files:', Object.fromEntries(runMap));

  // Mapping rules based on exam, year, round, and counselling body/source
  const fileMappings: Array<{
    file: string;
    condition: string;
    params: any[];
  }> = [
    { file: 'ailet_2024_r1.json', condition: `exam = 'AILET' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'ailet_2025_r1.json', condition: `exam = 'AILET' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'clat_2024_r1.json', condition: `exam = 'CLAT' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'clat_2024_r2.json', condition: `exam = 'CLAT' AND year = 2024 AND round = '2'`, params: [] },
    { file: 'clat_2025_r1.json', condition: `exam = 'CLAT' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'du_csas_2024_r1.json', condition: `exam = 'CUET' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'du_csas_2024_r2.json', condition: `exam = 'CUET' AND year = 2024 AND round = '2'`, params: [] },
    { file: 'du_csas_2025_r1.json', condition: `exam = 'CUET' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'kcet_2024_r1.json', condition: `exam = 'KCET' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'kcet_2025_r1.json', condition: `exam = 'KCET' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'mht_cet_2024_r1.json', condition: `exam = 'MHT-CET' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'mht_cet_2025_r1.json', condition: `exam = 'MHT-CET' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'tnea_2024_r1.json', condition: `exam = 'TNEA' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'tnea_2025_r1.json', condition: `exam = 'TNEA' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'uptac_2024_r1.json', condition: `exam = 'JEE-Main' AND source_id = 'b801870d-0ee8-4f81-a549-73d2935c56df' AND year = 2024`, params: [] },
    { file: 'uptac_2025_r1.json', condition: `exam = 'JEE-Main' AND source_id = 'b801870d-0ee8-4f81-a549-73d2935c56df' AND year = 2025`, params: [] },
    { file: 'wbjee_2024_r1.json', condition: `exam = 'WBJEE' AND year = 2024 AND round = '1'`, params: [] },
    { file: 'wbjee_2025_r1.json', condition: `exam = 'WBJEE' AND year = 2025 AND round = '1'`, params: [] },
    { file: 'neet_ka_2024_r1.json', condition: `exam = 'NEET-UG' AND source_id = '9d0e3692-9700-4fef-96e6-69b8a8f950b5' AND year = 2024`, params: [] },
    { file: 'neet_ka_2025_r1.json', condition: `exam = 'NEET-UG' AND source_id = '9d0e3692-9700-4fef-96e6-69b8a8f950b5' AND year = 2025`, params: [] },
    { file: 'neet_mh_2024_r1.json', condition: `exam = 'NEET-UG' AND source_id = '09514c27-de90-4b06-bf06-b03e2b7d3ef7' AND year = 2024`, params: [] },
    { file: 'neet_mh_2025_r1.json', condition: `exam = 'NEET-UG' AND source_id = '09514c27-de90-4b06-bf06-b03e2b7d3ef7' AND year = 2025`, params: [] },
    { file: 'neet_tn_2024_r1.json', condition: `exam = 'NEET-UG' AND source_id = '6fac8bea-7418-456a-94e9-32dd7b797737' AND year = 2024`, params: [] },
    { file: 'neet_tn_2025_r1.json', condition: `exam = 'NEET-UG' AND source_id = '6fac8bea-7418-456a-94e9-32dd7b797737' AND year = 2025`, params: [] }
  ];

  let totalUpdated = 0;
  for (const m of fileMappings) {
    const runId = runMap.get(m.file);
    if (!runId) {
      console.warn(`No import run found for file: ${m.file}`);
      continue;
    }

    const updateRes = await client.query(`
      UPDATE cf_cutoffs
      SET import_run_id = $1
      WHERE ${m.condition} AND import_run_id IS NULL;
    `, [runId, ...m.params]);

    console.log(`Linked ${updateRes.rowCount} rows to run ${runId} (${m.file})`);
    totalUpdated += updateRes.rowCount;
  }

  console.log(`\nTotal cutoffs updated with import_run_id: ${totalUpdated} / 96`);

  const remainingNull = await client.query(`
    SELECT exam, count(*) 
    FROM cf_cutoffs 
    WHERE created_at >= '2026-11-10' AND import_run_id IS NULL 
    GROUP BY exam;
  `);
  console.log('Remaining NULL import_run_id cutoffs from Nov 10 ingestion:', remainingNull.rows);

  await client.end();
}

main().catch(console.error);
