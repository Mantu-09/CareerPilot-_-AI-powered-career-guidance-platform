import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';
import sequelize from '../../src/config/database';
import { assertAllowedDb, execStatement, selectRows } from '../../src/models/college-finder/db-helpers';

interface MccRow {
  sno: number;
  rank: number;
  quota: string;
  institute: string;
  course: string;
  allotted_category: string;
  candidate_category: string;
  remarks: string;
}

const DOC_HASH = '7ee258fa88fe41c25604ff673056d12c82b43bb8ce533d1e76f8f10fa036b7bb';
const SOURCE_ID = '3a5c4017-0e83-4a2b-809f-83547c9f838b';
const YEAR = 2026;
const ROUND = '1';

async function main() {
  await assertAllowedDb('importMccPilot');

  const jsonPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_2026_round_1_rows.json');
  const resPath = path.resolve('docs/college-finder/imports/mcc/raw/2026/mcc_resolved_institutes.json');

  if (!fs.existsSync(jsonPath) || !fs.existsSync(resPath)) {
    throw new Error('Required data files missing');
  }

  const rawData: MccRow[] = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const resolutions: Record<string, any> = JSON.parse(fs.readFileSync(resPath, 'utf-8'));
  console.log(`Loaded ${rawData.length} allotment rows and ${Object.keys(resolutions).length} institute resolutions.`);

  // Group candidate rows by (institute, course, quota, allotted_category)
  const groups = new Map<string, {
    instituteRaw: string;
    course: string;
    quota: string;
    allottedCategory: string;
    ranks: number[];
  }>();

  for (const r of rawData) {
    const key = `${r.institute}|||${r.course}|||${r.quota}|||${r.allotted_category}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        instituteRaw: r.institute,
        course: r.course,
        quota: r.quota,
        allottedCategory: r.allotted_category,
        ranks: []
      };
      groups.set(key, g);
    }
    g.ranks.push(r.rank);
  }

  console.log(`Total candidate allotment groups: ${groups.size}`);

  const rowsToInsert: any[] = [];
  let quarantinedCount = 0;
  let quarantinedSeats = 0;

  for (const g of groups.values()) {
    const res = resolutions[g.instituteRaw];
    if (!res || res.status !== 'resolved') {
      quarantinedCount++;
      quarantinedSeats += g.ranks.length;
      continue;
    }

    g.ranks.sort((a, b) => a - b);
    const openingRank = g.ranks[0];
    const closingRank = g.ranks[g.ranks.length - 1];
    const seatsAllotted = g.ranks.length;

    rowsToInsert.push({
      id: uuidv4(),
      collegeId: res.collegeId,
      programId: null,
      programNameRaw: g.course,
      exam: 'NEET-UG',
      examCode: 'NEET-UG',
      counsellingBody: 'MCC',
      year: YEAR,
      round: ROUND,
      quota: g.quota,
      seatCategory: g.allottedCategory,
      seatType: g.allottedCategory,
      genderPool: 'Gender-Neutral',
      openingRank,
      closingRank,
      seatsAllotted,
      sourceId: SOURCE_ID,
      verifiedStatus: 'unverified',
      method: 'derived_from_allotment',
      cutoffMethod: 'derived_from_allotment',
      confidence: 1.0,
      docHash: DOC_HASH,
      rankKind: 'NEET-UG',
      rankBasis: 'common_rank',
      isPreparatory: false,
    });
  }

  console.log(`Resolved cutoff groups to insert: ${rowsToInsert.length}`);
  console.log(`Quarantined groups (unresolved institutes): ${quarantinedCount} (${quarantinedSeats} candidate allotments)`);

  // Transactional Upsert
  const t = await sequelize.transaction();
  try {
    const runId = uuidv4();
    const mccPdfUrl = 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf';

    // 1. Update source record & create cf_import_runs record
    await execStatement(
      sequelize,
      `UPDATE cf_sources
       SET file_checksum = :docHash,
           source_url = :mccPdfUrl,
           academic_year = '2026',
           retrieved_at = NOW(),
           updated_at = NOW()
       WHERE id = :sourceId`,
      { docHash: DOC_HASH, mccPdfUrl, sourceId: SOURCE_ID },
      { transaction: t }
    );

    await execStatement(
      sequelize,
      `INSERT INTO cf_import_runs (
         id, source_type, file_name, status, dry_run,
         rows_read, inserted, updated, skipped, unchanged,
         started_at, finished_at, created_at, updated_at
       ) VALUES (
         :runId, 'csv_cutoffs', 'mcc_2026_round_1_rows.json', 'completed', false,
         :rowsRead, :insertedCount, 0, 0, 0,
         NOW(), NOW(), NOW(), NOW()
       )`,
      { runId, rowsRead: rawData.length, insertedCount: rowsToInsert.length },
      { transaction: t }
    );

    // 2. Clear previous pilot rows if any
    await execStatement(
      sequelize,
      `DELETE FROM cf_cutoffs
       WHERE year = :year
         AND round = :round
         AND exam_code = 'NEET-UG'
         AND counselling_body = 'MCC'`,
      { year: YEAR, round: ROUND },
      { transaction: t }
    );

    // 3. Insert in batches of 100
    const BATCH_SIZE = 100;
    for (let i = 0; i < rowsToInsert.length; i += BATCH_SIZE) {
      const chunk = rowsToInsert.slice(i, i + BATCH_SIZE);
      console.log(`Inserting batch ${i / BATCH_SIZE + 1} of ${Math.ceil(rowsToInsert.length / BATCH_SIZE)} (${chunk.length} rows)...`);
      const valueClauses: string[] = [];
      const params: Record<string, any> = {
        sourceId: SOURCE_ID,
        runId,
        mccPdfUrl,
        docHash: DOC_HASH,
        year: YEAR,
        round: ROUND,
      };

      chunk.forEach((r, idx) => {
        valueClauses.push(`(
          :id_${idx}, :cid_${idx}, NULL, :pname_${idx}, 'NEET-UG', 'NEET-UG', 'MCC',
          :year, :round, :quota_${idx}, :cat_${idx}, :stype_${idx}, 'Gender-Neutral',
          :orank_${idx}, :crank_${idx}, :seats_${idx}, :sourceId, :runId, :mccPdfUrl,
          'unverified', 'derived_from_allotment', 'derived_from_allotment', 1.0,
          :docHash, 'NEET-UG', 'common_rank', false,
          NOW(), NOW(), NOW()
        )`);

        params[`id_${idx}`] = r.id;
        params[`cid_${idx}`] = r.collegeId;
        params[`pname_${idx}`] = r.programNameRaw;
        params[`quota_${idx}`] = r.quota;
        params[`cat_${idx}`] = r.seatCategory;
        params[`stype_${idx}`] = r.seatType;
        params[`orank_${idx}`] = r.openingRank;
        params[`crank_${idx}`] = r.closingRank;
        params[`seats_${idx}`] = r.seatsAllotted;
      });

      const sql = `
        INSERT INTO cf_cutoffs (
          id, college_id, program_id, program_name_raw, exam, exam_code, counselling_body,
          year, round, quota, seat_category, seat_type, gender_pool,
          opening_rank, closing_rank, seats_allotted, source_id, import_run_id, source_ref,
          verified_status, method, cutoff_method, confidence,
          doc_hash, rank_kind, rank_basis, is_preparatory,
          retrieved_at, created_at, updated_at
        ) VALUES
          ${valueClauses.join(',\n')}
        ON CONFLICT (
          college_id,
          COALESCE(program_id, '00000000-0000-0000-0000-000000000000'::uuid),
          COALESCE(exam_code, ''),
          COALESCE(year::text, ''),
          COALESCE(round, ''),
          COALESCE(quota, ''),
          COALESCE(seat_type, ''),
          COALESCE(gender_pool, '')
        )
        DO UPDATE SET
          opening_rank = EXCLUDED.opening_rank,
          closing_rank = EXCLUDED.closing_rank,
          seats_allotted = EXCLUDED.seats_allotted,
          rank_basis = EXCLUDED.rank_basis,
          doc_hash = EXCLUDED.doc_hash,
          updated_at = NOW()
      `;

      try {
        await execStatement(sequelize, sql, params, { transaction: t });
      } catch (batchErr: any) {
        console.error(`ERROR in batch ${i / BATCH_SIZE + 1}:`, batchErr.message, batchErr.parent?.detail, batchErr.parent?.message);
        throw batchErr;
      }
    }

    await t.commit();
    console.log(`Successfully committed ${rowsToInsert.length} derived cutoffs to cf_cutoffs!`);
  } catch (err) {
    await t.rollback();
    console.error('Failed to commit cutoffs:', err);
    throw err;
  }

  // Print spot checks from live SQL
  console.log('\n================ LIVE SQL SPOT-CHECKS FOR TARGET INSTITUTIONS ================');
  const targetColleges = [
    { label: '1. AIIMS New Delhi MBBS', id: '106b20a1-7c01-4aeb-a8d0-6459921c93f3' },
    { label: '2. Maulana Azad Medical College MBBS', id: 'fccbd0a6-39dd-44b9-a9e2-b46d45e48005' },
    { label: '3. VMMC and Safdarjung Hospital MBBS', id: 'b8dbc7b6-f9cb-44ab-9e8d-07743a3f1118' },
    { label: '4. JIPMER Puducherry MBBS', id: '21af3e65-9b1b-460d-bbf0-799ded10f0e4' },
    { label: '5. Lady Hardinge Medical College MBBS', id: '2639d14c-4a99-4ce9-8b97-549995fd611e' },
  ];

  for (const target of targetColleges) {
    console.log(`\n--- ${target.label} (College ID: ${target.id}) ---`);
    const rows = await selectRows<any>(
      sequelize,
      `SELECT 
         c.name as college_name,
         c.aishe_code,
         cut.program_name_raw as course,
         cut.quota,
         cut.seat_category,
         cut.opening_rank,
         cut.closing_rank,
         cut.seats_allotted,
         cut.rank_basis,
         cut.rank_kind,
         cut.cutoff_method,
         cut.method,
         cut.verified_status
       FROM cf_cutoffs cut
       JOIN cf_colleges c ON c.id = cut.college_id
       WHERE cut.college_id = :collegeId
         AND cut.year = :year
         AND cut.round = :round
         AND cut.program_name_raw = 'MBBS'
       ORDER BY cut.opening_rank ASC`,
      { collegeId: target.id, year: YEAR, round: ROUND }
    );

    if (!rows || rows.length === 0) {
      console.log('  No rows found in database!');
    } else {
      console.log(`  Found ${rows.length} derived cutoff categories:`);
      for (const r of rows) {
        console.log(`  [${r.aishe_code}] ${r.quota} | Category: ${r.seat_category} | OR: ${r.opening_rank} | CR: ${r.closing_rank} | Seats: ${r.seats_allotted} | Basis: ${r.rank_basis} | Method: ${r.cutoff_method} (${r.verified_status})`);
      }
    }
  }

  // Print dev table stats
  const totalCount = await selectRows<any>(
    sequelize,
    `SELECT 
       COUNT(*) as total_cutoffs,
       COUNT(DISTINCT college_id) as distinct_colleges,
       SUM(seats_allotted) as total_seats
     FROM cf_cutoffs
     WHERE year = :year AND round = :round AND exam_code = 'NEET-UG'`,
    { year: YEAR, round: ROUND }
  );

  console.log('\n--- FINAL DEV DATABASE METRICS FOR NEET-UG 2026 ROUND 1 ---');
  console.log(JSON.stringify(totalCount[0], null, 2));

  await sequelize.close();
}

main().catch(console.error);
