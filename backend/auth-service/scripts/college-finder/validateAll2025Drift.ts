import { sequelize } from '../../src/config/database';
import { assertAllowedDb, selectRows } from '../../src/models/college-finder/db-helpers';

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

async function run() {
  await assertAllowedDb('validateAll2025Drift');

  console.log(`\n══════════════════════════════════════════════════════════════════════`);
  console.log(`📊 JoSAA 2025 Multi-Round Closing Rank Drift Analysis (Rounds 1 ➔ 6)`);
  console.log(`══════════════════════════════════════════════════════════════════════\n`);

  for (let r = 2; r <= 6; r++) {
    const prevRound = String(r - 1);
    const currRound = String(r);

    console.log(`\n──────────────────────────────────────────────────────────────────────`);
    console.log(`🔄 Round ${prevRound} ➔ Round ${currRound}:`);
    console.log(`──────────────────────────────────────────────────────────────────────`);

    const [prevStats] = await selectRows<{ count: string; distinct_institutes: string }>(
      sequelize,
      `SELECT count(*)::text as count, count(DISTINCT college_id)::text as distinct_institutes
       FROM cf_cutoffs
       WHERE year = 2025 AND round = :prevRound`,
      { prevRound }
    );

    const [currStats] = await selectRows<{ count: string; distinct_institutes: string }>(
      sequelize,
      `SELECT count(*)::text as count, count(DISTINCT college_id)::text as distinct_institutes
       FROM cf_cutoffs
       WHERE year = 2025 AND round = :currRound`,
      { currRound }
    );

    console.log(`  Round ${prevRound}: ${prevStats.count} cutoffs (${prevStats.distinct_institutes} institutes)`);
    console.log(`  Round ${currRound}: ${currStats.count} cutoffs (${currStats.distinct_institutes} institutes)`);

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
         WHERE c.year = 2025 AND c.round = :currRound
           AND p.closing_rank IS NOT NULL AND c.closing_rank IS NOT NULL
       )
       SELECT
         count(*)::text AS matched_rows,
         count(*) FILTER (WHERE curr_cr > prev_cr)::text AS cr_relaxed,
         count(*) FILTER (WHERE curr_cr = prev_cr)::text AS cr_unchanged,
         count(*) FILTER (WHERE curr_cr < prev_cr)::text AS cr_dropped
       FROM matched`,
      { prevRound, currRound }
    );

    const matchedCount = parseInt(driftStats.matched_rows, 10);
    const relaxedCount = parseInt(driftStats.cr_relaxed, 10);
    const unchangedCount = parseInt(driftStats.cr_unchanged, 10);
    const droppedCount = parseInt(driftStats.cr_dropped, 10);

    const dropShare = matchedCount > 0 ? ((droppedCount / matchedCount) * 100).toFixed(2) : '0.00';
    const relaxShare = matchedCount > 0 ? ((relaxedCount / matchedCount) * 100).toFixed(2) : '0.00';
    const unchangedShare = matchedCount > 0 ? ((unchangedCount / matchedCount) * 100).toFixed(2) : '0.00';

    console.log(`  Drift: Relaxed: ${relaxedCount} (${relaxShare}%) | Unchanged: ${unchangedCount} (${unchangedShare}%) | Dropped: ${droppedCount} (${dropShare}%)`);

    if (droppedCount > 0) {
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
         WHERE c.year = 2025 AND c.round = :currRound
           AND c.closing_rank < p.closing_rank
         ORDER BY drop_amount DESC
         LIMIT 5;`,
        { prevRound, currRound }
      );
      console.log(`  Top Drops in closing rank:`);
      console.table(
        topDrops.map((d) => ({
          Institute: d.college_name.slice(0, 25),
          Program: d.program_name.slice(0, 25),
          Quota: d.quota,
          Category: d.seat_type,
          PrevCR: d.prev_cr,
          CurrCR: d.curr_cr,
          Drop: -d.drop_amount,
        }))
      );
    }
  }

  await sequelize.close();
}

run().catch((err) => {
  console.error('❌ Drift analysis error:', err);
  process.exit(1);
});
