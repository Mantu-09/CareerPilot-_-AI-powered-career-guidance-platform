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

  console.log('=== PART 1: EXACT TABLE COUNTS ===');
  const tablesRes = await client.query(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND table_name LIKE 'cf_%'
    ORDER BY table_name;
  `);

  for (const row of tablesRes.rows) {
    const table = row.table_name;
    const cntRes = await client.query(`SELECT count(*) as cnt FROM "${table}"`);
    console.log(`${table}: ${cntRes.rows[0].cnt}`);
  }

  console.log('\n=== PART 2: CF_PROGRAMS SOURCES & BREAKDOWN ===');
  const progRes = await client.query(`
    SELECT source_id, count(*), min(created_at) as min_created, max(created_at) as max_created
    FROM cf_programs
    GROUP BY source_id;
  `);
  console.log('cf_programs by source_id:', progRes.rows);

  const progSources = await client.query(`
    SELECT s.source_name, s.document_type, count(p.id)
    FROM cf_programs p
    LEFT JOIN cf_sources s ON s.id = p.source_id
    GROUP BY s.source_name, s.document_type;
  `);
  console.log('cf_programs by source name:', progSources.rows);

  console.log('\n=== PART 3: CF_PROGRAM_INTAKE_HISTORY BREAKDOWN ===');
  const intakeRes = await client.query(`
    SELECT academic_year, count(*), min(created_at), max(created_at)
    FROM cf_program_intake_history
    GROUP BY academic_year;
  `);
  console.log('cf_program_intake_history by academic_year:', intakeRes.rows);

  const intakeProgRes = await client.query(`
    SELECT p.program_name, count(*) 
    FROM cf_program_intake_history h
    JOIN cf_programs p ON p.id = h.program_id
    WHERE h.created_at > (SELECT min(created_at) + interval '1 day' FROM cf_program_intake_history)
    GROUP BY p.program_name;
  `);
  console.log('Non-JoSAA intake history rows:', intakeProgRes.rows);

  console.log('\n=== PART 4: CF_COLLEGE_EMBEDDINGS BREAKDOWN ===');
  const embRes = await client.query(`
    SELECT namespace, count(*), min(created_at), max(created_at)
    FROM cf_college_embeddings
    GROUP BY namespace;
  `);
  console.log('cf_college_embeddings by namespace:', embRes.rows);

  console.log('\n=== PART 5: DYNAMIC USER TABLES (cf_fee_submissions, cf_correction_requests, cf_freshness_alerts) ===');
  const feeSub = await client.query(`SELECT id, college_id, source_type, created_at FROM cf_fee_submissions ORDER BY created_at DESC;`);
  console.log('cf_fee_submissions count:', feeSub.rows.length);
  console.log('cf_fee_submissions sample:', feeSub.rows.slice(0, 5));

  const corrReq = await client.query(`SELECT id, college_id, entity_type, created_at FROM cf_correction_requests ORDER BY created_at DESC;`);
  console.log('cf_correction_requests count:', corrReq.rows.length);
  console.log('cf_correction_requests sample:', corrReq.rows.slice(0, 5));

  const freshAlert = await client.query(`SELECT id, source_id, alert_type, status, created_at FROM cf_freshness_alerts ORDER BY created_at DESC;`);
  console.log('cf_freshness_alerts count:', freshAlert.rows.length);
  console.log('cf_freshness_alerts sample:', freshAlert.rows);

  console.log('\n=== PART 6: ORIGIN OF ROWS IN cf_fees (16), cf_fee_components (68), cf_campus_infrastructure (2), cf_official_links (8), cf_application_deadlines (3) ===');
  const feesRes = await client.query(`
    SELECT f.id, f.college_id, c.name as college_name, f.source_id, s.source_name, f.academic_year, f.fee_type, f.amount_inr, f.created_at
    FROM cf_fees f
    LEFT JOIN cf_colleges c ON c.id = f.college_id
    LEFT JOIN cf_sources s ON s.id = f.source_id;
  `);
  console.log('cf_fees (16 rows):', feesRes.rows);

  const feeCompRes = await client.query(`
    SELECT fc.component, count(*), min(fc.amount_inr) as min_amt, max(fc.amount_inr) as max_amt
    FROM cf_fee_components fc
    GROUP BY fc.component;
  `);
  console.log('cf_fee_components breakdown by component (total 68):', feeCompRes.rows);

  const campusRes = await client.query(`
    SELECT ci.id, ci.college_id, c.name as college_name, ci.source_id, s.source_name, ci.method, ci.verification_state, ci.created_at
    FROM cf_campus_infrastructure ci
    LEFT JOIN cf_colleges c ON c.id = ci.college_id
    LEFT JOIN cf_sources s ON s.id = ci.source_id;
  `);
  console.log('cf_campus_infrastructure (2 rows):', campusRes.rows);

  const linksRes = await client.query(`
    SELECT ol.id, ol.college_id, c.name as college_name, ol.link_type, ol.url, ol.source_url, ol.status, ol.created_at
    FROM cf_official_links ol
    LEFT JOIN cf_colleges c ON c.id = ol.college_id;
  `);
  console.log('cf_official_links (8 rows):', linksRes.rows);

  const deadlinesRes = await client.query(`
    SELECT d.id, d.college_id, c.name as college_name, d.exam_name, d.admission_cycle, d.application_end_date, d.source_url, d.created_at
    FROM cf_application_deadlines d
    LEFT JOIN cf_colleges c ON c.id = d.college_id;
  `);
  console.log('cf_application_deadlines (3 rows):', deadlinesRes.rows);

  await client.end();
}

main().catch(console.error);
