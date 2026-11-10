import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';
import { sequelize } from '../../src/config/database';

function getArg(flag: string): string | undefined {
  const args = process.argv.slice(2);
  const idx = args.indexOf(flag);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  const prefix = `${flag}=`;
  const match = args.find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
}

interface DriftRow {
  college_name: string;
  program_name: string;
  quota: string;
  seat_type: string;
  gender_pool: string;
  prev_cr: number;
  curr_cr: number;
  drop_amount: number;
}

async function main() {
  await assertAllowedDb('validateRoundDrift');

  const currRound = getArg('--current-round') || '2';
  const prevRound = getArg('--previous-round') || String(parseInt(currRound, 10) - 1);
  const year = parseInt(getArg('--year') || '2026', 10);

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`📊 JoSAA ${year} Closing Rank Drift Analysis: Round ${prevRound} ➔ Round ${currRound}`);
  console.log(`══════════════════════════════════════════════════════════════════════\n`);

  // 1. Row counts per round
  const [prevStats] = await selectRows<{ count: string; distinct_institutes: string }>(
    sequelize,
    `SELECT count(*)::text as count, count(DISTINCT college_id)::text as distinct_institutes
     FROM cf_cutoffs
     WHERE year = :year AND round = :prevRound`,
    { year, prevRound }
  );

  const [currStats] = await selectRows<{ count: string; distinct_institutes: string }>(
    sequelize,
    `SELECT count(*)::text as count, count(DISTINCT college_id)::text as distinct_institutes
     FROM cf_cutoffs
     WHERE year = :year AND round = :currRound`,
    { year, currRound }
  );

  console.log(`  Round ${prevRound}: ${prevStats.count} cutoffs across ${prevStats.distinct_institutes} institutes`);
  console.log(`  Round ${currRound}: ${currStats.count} cutoffs across ${currStats.distinct_institutes} institutes`);
  const rowDiff = parseInt(currStats.count, 10) - parseInt(prevStats.count, 10);
  console.log(`  Net Row Difference: ${rowDiff >= 0 ? '+' : ''}${rowDiff} rows\n`);

  // 2. Drift analysis across matched rows
  const [driftStats] = await selectRows<{
    matched_rows: string;
    cr_relaxed: string;
    cr_unchanged: string;
    cr_dropped: string;
  }>(
    sequelize,
    `WITH matched AS (
       SELECT
         p.closing_rank AS prev_cr,
         c.closing_rank AS curr_cr
       FROM cf_cutoffs c
       JOIN cf_cutoffs p ON p.college_id = c.college_id
                        AND p.program_name_raw = c.program_name_raw
                        AND p.quota = c.quota
                        AND p.seat_type = c.seat_type
                        AND p.gender_pool = c.gender_pool
                        AND p.year = c.year
                        AND p.round = :prevRound
       WHERE c.year = :year AND c.round = :currRound
         AND p.closing_rank IS NOT NULL AND c.closing_rank IS NOT NULL
     )
     SELECT
       count(*)::text AS matched_rows,
       count(*) FILTER (WHERE curr_cr > prev_cr)::text AS cr_relaxed,
       count(*) FILTER (WHERE curr_cr = prev_cr)::text AS cr_unchanged,
       count(*) FILTER (WHERE curr_cr < prev_cr)::text AS cr_dropped
     FROM matched`,
    { year, prevRound, currRound }
  );

  const matchedCount = parseInt(driftStats.matched_rows, 10);
  const relaxedCount = parseInt(driftStats.cr_relaxed, 10);
  const unchangedCount = parseInt(driftStats.cr_unchanged, 10);
  const droppedCount = parseInt(driftStats.cr_dropped, 10);

  const dropShare = matchedCount > 0 ? ((droppedCount / matchedCount) * 100).toFixed(2) : '0.00';
  const relaxShare = matchedCount > 0 ? ((relaxedCount / matchedCount) * 100).toFixed(2) : '0.00';
  const unchangedShare = matchedCount > 0 ? ((unchangedCount / matchedCount) * 100).toFixed(2) : '0.00';

  console.log(`📈 Drift Breakdown (${matchedCount} matched rows between rounds):`);
  console.log(`  • Relaxed (CR increased / competition eased): ${relaxedCount} (${relaxShare}%)`);
  console.log(`  • Unchanged (CR identical):                  ${unchangedCount} (${unchangedShare}%)`);
  console.log(`  • Dropped (CR fell / competition tightened):  ${droppedCount} (${dropShare}%)\n`);

  // 3. Top 10 largest drops in closing rank
  const topDrops = await selectRows<DriftRow>(
    sequelize,
    `SELECT
       col.name AS college_name,
       c.program_name_raw AS program_name,
       c.quota,
       c.seat_type,
       c.gender_pool,
       p.closing_rank AS prev_cr,
       c.closing_rank AS curr_cr,
       (p.closing_rank - c.closing_rank) AS drop_amount
     FROM cf_cutoffs c
     JOIN cf_colleges col ON col.id = c.college_id
     JOIN cf_cutoffs p ON p.college_id = c.college_id
                      AND p.program_name_raw = c.program_name_raw
                      AND p.quota = c.quota
                      AND p.seat_type = c.seat_type
                      AND p.gender_pool = c.gender_pool
                      AND p.year = c.year
                      AND p.round = :prevRound
     WHERE c.year = :year AND c.round = :currRound
       AND c.closing_rank < p.closing_rank
     ORDER BY drop_amount DESC
     LIMIT 10;`,
    { year, prevRound, currRound }
  );

  if (topDrops.length > 0) {
    console.log(`🔍 10 Largest Drops in Closing Rank (for review without rejecting):`);
    console.table(
      topDrops.map((d) => ({
        Institute: d.college_name.slice(0, 32),
        Branch: d.program_name.slice(0, 28),
        Quota: d.quota,
        SeatType: d.seat_type,
        RoundPrev: d.prev_cr,
        RoundCurr: d.curr_cr,
        Drop: -d.drop_amount,
      }))
    );
  } else {
    console.log(`  No closing rank drops found (all cutoffs stayed flat or relaxed).`);
  }

  // 4. Sample 5 rows for this round
  const sampleRows = await selectRows<{
    college_name: string;
    program_name: string;
    quota: string;
    seat_type: string;
    opening_rank: number;
    closing_rank: number;
    rank_basis: string | null;
  }>(
    sequelize,
    `SELECT
       col.name AS college_name,
       c.program_name_raw AS program_name,
       c.quota,
       c.seat_type,
       c.opening_rank,
       c.closing_rank,
       c.rank_basis
     FROM cf_cutoffs c
     JOIN cf_colleges col ON col.id = c.college_id
     WHERE c.year = :year AND c.round = :currRound
     ORDER BY c.closing_rank ASC
     LIMIT 5;`,
    { year, currRound }
  );

  console.log(`\n🔎 5 Sample Rows for 2026 Round ${currRound}:`);
  console.table(sampleRows);

  await sequelize.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
