import fs from 'fs';
import path from 'path';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('deleteOrphanCutoffs');

  console.log('══════════════════════════════════════════════════════════════════════');
  console.log('🗑️ DELETING ORPHAN CUTOFFS (Transaction with Rollback SQL)');
  console.log('══════════════════════════════════════════════════════════════════════\n');

  // 1. Before counts
  const [beforeByYear]: any = await sequelize.query(`
    SELECT year, count(*)::int as count
    FROM cf_cutoffs
    GROUP BY year
    ORDER BY year DESC;
  `);

  const [beforeOrphans]: any = await sequelize.query(`
    SELECT 
      c.year,
      col.name as college_name,
      col.aishe_code,
      count(*)::int as orphan_count
    FROM cf_cutoffs c
    LEFT JOIN cf_colleges col ON col.id = c.college_id
    WHERE c.college_id NOT IN (
      SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
    )
    GROUP BY c.year, col.name, col.aishe_code
    ORDER BY c.year DESC, orphan_count DESC;
  `);

  console.log('Before Cutoff Counts by Year:');
  console.table(beforeByYear);

  console.log('\nOrphan Cutoffs to Delete:');
  console.table(beforeOrphans);

  // 2. Extract rows to delete for rollback SQL generation
  const [orphanRows]: any = await sequelize.query(`
    SELECT *
    FROM cf_cutoffs
    WHERE college_id NOT IN (
      SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
    );
  `);
  console.log(`\nFound ${orphanRows.length} total orphan rows to delete.`);

  // Generate rollback SQL script
  const rollbackSqlPath = path.resolve('docs/college-finder/sql/015_delete_orphan_cutoffs_rollback.sql');
  const migrationSqlPath = path.resolve('docs/college-finder/sql/015_delete_orphan_cutoffs.sql');

  const migrationSql = `-- 015_delete_orphan_cutoffs.sql
-- Removes cutoffs associated with colleges not present in cf_institute_codes (scheme='JOSAA')
BEGIN;

DELETE FROM cf_cutoffs
WHERE college_id NOT IN (
  SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
);

COMMIT;
`;
  fs.writeFileSync(migrationSqlPath, migrationSql, 'utf8');

  // Build rollback INSERT statement batches
  let rollbackSql = `-- 015_delete_orphan_cutoffs_rollback.sql\n-- Restores deleted orphan cutoffs\nBEGIN;\n\n`;
  for (const r of orphanRows) {
    const cols = Object.keys(r);
    const vals = cols.map(c => {
      const v = r[c];
      if (v === null || v === undefined) return 'NULL';
      if (typeof v === 'number') return v;
      if (typeof v === 'boolean') return v ? 'true' : 'false';
      if (v instanceof Date) return `'${v.toISOString()}'`;
      return `'${String(v).replace(/'/g, "''")}'`;
    });
    rollbackSql += `INSERT INTO cf_cutoffs (${cols.join(', ')}) VALUES (${vals.join(', ')}) ON CONFLICT DO NOTHING;\n`;
  }
  rollbackSql += `\nCOMMIT;\n`;
  fs.writeFileSync(rollbackSqlPath, rollbackSql, 'utf8');
  console.log(`\n✅ Generated migration SQL: ${migrationSqlPath}`);
  console.log(`✅ Generated rollback SQL: ${rollbackSqlPath} (${orphanRows.length} insert statements)`);

  // 3. Execute delete inside transaction
  const t = await sequelize.transaction();
  try {
    const [deletedResult]: any = await sequelize.query(`
      DELETE FROM cf_cutoffs
      WHERE college_id NOT IN (
        SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
      )
      RETURNING id, year, college_id;
    `, { transaction: t });

    console.log(`\nDeleted ${deletedResult.length} rows inside transaction.`);
    await t.commit();
    console.log('Transaction committed successfully.');
  } catch (err) {
    await t.rollback();
    console.error('Transaction rolled back due to error:', err);
    throw err;
  }

  // 4. After counts
  const [afterByYear]: any = await sequelize.query(`
    SELECT year, count(*)::int as count
    FROM cf_cutoffs
    GROUP BY year
    ORDER BY year DESC;
  `);

  const [afterOrphans]: any = await sequelize.query(`
    SELECT count(*)::int as count
    FROM cf_cutoffs
    WHERE college_id NOT IN (
      SELECT college_id FROM cf_institute_codes WHERE scheme = 'JOSAA'
    );
  `);

  console.log('\nAfter Cutoff Counts by Year:');
  console.table(afterByYear);
  console.log(`Remaining Orphan Cutoffs: ${afterOrphans[0].count}`);

  await sequelize.close();
}

main().catch(console.error);
