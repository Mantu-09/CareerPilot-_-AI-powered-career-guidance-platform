import { sequelize } from '../../src/config/database';
import { assertAllowedDb } from '../../src/models/college-finder/db-helpers';

async function main() {
  await assertAllowedDb('auditMatcherMethods');

  console.log('=== MATCH METHOD BREAKDOWN IN cf_institute_codes (scheme=\'JOSAA\') ===');

  const [methods]: any = await sequelize.query(`
    SELECT match_method, count(*)::int as count
    FROM cf_institute_codes
    WHERE scheme = 'JOSAA'
    GROUP BY match_method
    ORDER BY count DESC;
  `);

  console.table(methods);

  // Inspect campus_keyword and trgm_similarity rows
  const [rows]: any = await sequelize.query(`
    SELECT 
      ic.code,
      ic.name_in_source,
      ic.match_method,
      ic.match_confidence,
      c.aishe_code,
      c.name as college_name,
      c.state,
      c.district
    FROM cf_institute_codes ic
    JOIN cf_colleges c ON c.id = ic.college_id
    WHERE ic.scheme = 'JOSAA' AND ic.match_method IN ('campus_keyword', 'trgm_similarity')
    ORDER BY ic.match_method, ic.name_in_source;
  `);

  console.log(`\nInspecting ${rows.length} rows using campus_keyword or trgm_similarity:`);

  // Detect city or state tokens in JoSAA name that don't appear in linked college name, state, or district
  const flagged: any[] = [];
  for (const r of rows) {
    const josaaTokens = r.name_in_source
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .filter((t: string) => t.length > 3 && !['indian', 'national', 'institute', 'technology', 'information', 'engineering', 'science', 'management', 'iiit', 'iiitdm'].includes(t));

    const targetText = `${r.college_name} ${r.state} ${r.district}`.toLowerCase();

    const missingTokens = josaaTokens.filter((tok: string) => !targetText.includes(tok));
    if (missingTokens.length > 0) {
      flagged.push({
        method: r.match_method,
        josaaName: r.name_in_source,
        college: `${r.college_name} (${r.district}, ${r.state})`,
        missingTokens: missingTokens.join(', '),
      });
    }
  }

  console.log(`\nFlagged rows where tokens in JoSAA name do not match target text (${flagged.length} rows):`);
  console.table(flagged);

  await sequelize.close();
}

main().catch(console.error);
