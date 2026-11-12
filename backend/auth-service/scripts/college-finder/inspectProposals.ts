import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('inspectProposals');

  console.log('=== LIVE SQL CANDIDATES FOR PROPOSALS ===\n');

  const searches = [
    {
      inst: 'CU Jharkhand',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Central University%Jharkhand%' OR (name ILIKE '%Jharkhand%' AND name ILIKE '%Central University%')`
    },
    {
      inst: 'Shri G. S. Institute of Technology and Science Indore',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%Govindram Seksaria%' OR name ILIKE '%G. S.%' OR name ILIKE '%GSITS%') AND state = 'madhya pradesh'`
    },
    {
      inst: 'IIIT Naya Raipur',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%International Institute of Information Technology%' OR name ILIKE '%IIIT%') AND state = 'chhattisgarh'`
    },
    {
      inst: 'BIT Patna Off-Campus',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%Birla Institute of Technology%' OR name ILIKE '%BIT%') AND state = 'bihar'`
    },
    {
      inst: 'BIT Deoghar Off-Campus',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%Birla Institute of Technology%' OR name ILIKE '%BIT%') AND (district ILIKE '%Deoghar%' OR state = 'jharkhand') LIMIT 5`
    },
    {
      inst: 'Constituent: School of Studies of Engg & Tech at Guru Ghasidas Vishwavidyalaya',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Guru Ghasidas%' AND state = 'chhattisgarh'`
    },
    {
      inst: 'Constituent: School of Engineering at Tezpur University',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE name ILIKE '%Tezpur University%' AND state = 'assam'`
    },
    {
      inst: 'Constituent: Institute of Engg & Tech at Dr. H. S. Gour University',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%Gour%' OR name ILIKE '%Sagar University%' OR name ILIKE '%Dr. Hari%') AND state = 'madhya pradesh' LIMIT 10`
    },
    {
      inst: 'Constituent: J.K. Institute of Applied Physics at University of Allahabad',
      sql: `SELECT id, aishe_code, name, state, district FROM cf_colleges WHERE (name ILIKE '%Allahabad University%' OR name ILIKE '%University of Allahabad%' OR name ILIKE '%J.K. Institute%') AND state = 'uttar pradesh' LIMIT 5`
    },
  ];

  for (const s of searches) {
    const [rows]: any = await sequelize.query(s.sql);
    console.log(`\n--- ${s.inst} ---`);
    console.table(rows);
  }

  await sequelize.close();
}

main().catch(console.error);
