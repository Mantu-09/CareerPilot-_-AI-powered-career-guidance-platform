/**
 * Export Indexable Colleges Script
 *
 * Extracts the 357 verified indexable colleges (completeness >= 50 or active cutoffs)
 * into a committed JSON file for static prerendering in postbuild.js without database queries.
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/exportIndexableColleges.ts
 */

import fs from 'fs';
import path from 'path';
import sequelize from '../../src/config/database';
import { selectRows } from '../../src/models/college-finder/db-helpers';

interface IndexableCollegeEntry {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  state: string;
  data_completeness_score: number;
  latest_nirf_rank: number | null;
  streams: string[];
  cutoff_count: number;
  updated_at?: string;
}

async function exportIndexableColleges() {
  console.log('[Export] Querying indexable colleges from database...');

  const query = `
    SELECT 
      c.id,
      c.slug,
      c.name,
      c.city,
      c.state,
      c.data_completeness_score,
      c.latest_nirf_rank,
      c.streams,
      c.updated_at,
      COUNT(cut.id)::int as cutoff_count
    FROM cf_colleges c
    LEFT JOIN cf_cutoffs cut ON cut.college_id = c.id
    WHERE c.is_fixture = FALSE
      AND c.status = 'active'
      AND (c.data_completeness_score >= 50 OR EXISTS (SELECT 1 FROM cf_cutoffs cut2 WHERE cut2.college_id = c.id))
    GROUP BY c.id
    ORDER BY c.data_completeness_score DESC, c.latest_nirf_rank ASC NULLS LAST, c.name ASC;
  `;

  const rows = await selectRows<any>(sequelize, query);
  console.log(`[Export] Retrieved ${rows.length} indexable colleges.`);

  const colleges: IndexableCollegeEntry[] = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    city: r.city || null,
    state: r.state,
    data_completeness_score: Number(r.data_completeness_score),
    latest_nirf_rank: r.latest_nirf_rank ? Number(r.latest_nirf_rank) : null,
    streams: Array.isArray(r.streams) ? r.streams : [],
    cutoff_count: Number(r.cutoff_count || 0),
    updated_at: r.updated_at ? new Date(r.updated_at).toISOString().split('T')[0] : '2026-11-10',
  }));

  const outDir = path.resolve(__dirname, '../../../../frontend/src/data');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, 'indexable-colleges.json');
  fs.writeFileSync(outPath, JSON.stringify(colleges, null, 2), 'utf8');

  console.log(`[Export] Wrote ${colleges.length} entries to ${outPath}`);
  console.log(`[Export] File size: ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB`);

  await sequelize.close();
}

exportIndexableColleges().catch((err) => {
  console.error('[Export Error]', err);
  process.exit(1);
});
