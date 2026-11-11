/**
 * College Finder — Dynamic Sitemap Generator (Prompt 12)
 *
 * Generates Google-compliant Sitemap Index and chunked sitemaps:
 *   • Chunks URLs into batches of max 5,000 entries each (max allowed 50,000; prompt specifies 5,000)
 *   • Includes only indexable college pages (data_completeness_score >= threshold, default 40)
 *   • Includes programmatic state listings (/colleges/state/:state and /colleges/state/:state/:stream)
 *   • Strictly excludes hidden / inactive colleges (status != 'active')
 *   • Outputs XML sitemap index + chunk files into frontend/public/
 *
 * Usage:
 *   npx tsx backend/auth-service/scripts/college-finder/generateSitemaps.ts [--dry-run] [--threshold 40] [--out-dir <path>]
 */

import fs from 'fs';
import path from 'path';
import {
  isCollegeIndexable,
  chunkSitemapUrls,
  buildSitemapIndexXml,
  buildUrlsetXml,
  slugifyState,
  slugifyStream,
  SitemapUrlEntry,
  MAX_SITEMAP_CHUNK_SIZE,
  DEFAULT_COMPLETENESS_INDEX_THRESHOLD,
  DEFAULT_SITE_BASE_URL,
} from '../../src/models/college-finder/seoHelpers';
import { INDIAN_STATES_UTS } from '../../src/models/college-finder/constants';
import { selectRows } from '../../src/models/college-finder/db-helpers';
import sequelize from '../../src/config/database';

interface CliArgs {
  dryRun: boolean;
  threshold: number;
  outDir: string;
}

function parseCliArgs(): CliArgs {
  const args = process.argv.slice(2);
  let dryRun = false;
  let threshold = DEFAULT_COMPLETENESS_INDEX_THRESHOLD;
  let outDir = path.resolve(__dirname, '../../../../frontend/public');

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--dry-run') {
      dryRun = true;
    } else if (args[i] === '--threshold' && args[i + 1]) {
      threshold = parseInt(args[i + 1], 10) || DEFAULT_COMPLETENESS_INDEX_THRESHOLD;
      i++;
    } else if (args[i] === '--out-dir' && args[i + 1]) {
      outDir = path.resolve(args[i + 1]);
      i++;
    }
  }

  return { dryRun, threshold, outDir };
}

export async function runGenerateSitemaps(cliArgs?: Partial<CliArgs>) {
  const args: CliArgs = {
    dryRun: cliArgs?.dryRun ?? false,
    threshold: cliArgs?.threshold ?? DEFAULT_COMPLETENESS_INDEX_THRESHOLD,
    outDir: cliArgs?.outDir ?? path.resolve(__dirname, '../../../../frontend/public'),
  };

  const todayStr = new Date().toISOString().split('T')[0];
  console.log(`\n======================================================`);
  console.log(`[Sitemap Generator] Starting College Finder sitemap build`);
  console.log(`  Threshold       : data_completeness_score >= ${args.threshold}`);
  console.log(`  Max Chunk Size  : ${MAX_SITEMAP_CHUNK_SIZE} URLs/file`);
  console.log(`  Target Out-Dir  : ${args.outDir}`);
  console.log(`  Dry Run         : ${args.dryRun}`);
  console.log(`======================================================\n`);

  const allUrls: SitemapUrlEntry[] = [];

  // 1. Core College Finder Listing Pages & Tool Hubs (Canonical and Indexable only)
  const coreHubs: Array<{ path: string; priority: number; changefreq: 'daily' | 'weekly' | 'monthly' }> = [
    { path: '/colleges', priority: 1.0, changefreq: 'daily' },
    { path: '/colleges/predictor', priority: 0.9, changefreq: 'weekly' },
    { path: '/colleges/predictor/methodology', priority: 0.8, changefreq: 'monthly' },
    { path: '/colleges/counselling', priority: 0.9, changefreq: 'weekly' },
    { path: '/colleges/data-and-methods', priority: 0.8, changefreq: 'monthly' },
    { path: '/colleges/management/profile-fit', priority: 0.8, changefreq: 'monthly' },
    { path: '/colleges/compare', priority: 0.8, changefreq: 'weekly' },
    { path: '/colleges/verify', priority: 0.7, changefreq: 'monthly' },
  ];

  for (const h of coreHubs) {
    allUrls.push({
      loc: `${DEFAULT_SITE_BASE_URL}${h.path}`,
      lastmod: todayStr,
      changefreq: h.changefreq,
      priority: h.priority,
    });
  }

  // 1.1 Counselling System Sub-Hubs
  const counsellingHubs = ['josaa', 'neet', 'mht-cet', 'kcet', 'tnea', 'wbjee', 'uptac', 'clat', 'du-csas'];
  for (const hub of counsellingHubs) {
    allUrls.push({
      loc: `${DEFAULT_SITE_BASE_URL}/colleges/counselling/${hub}`,
      lastmod: todayStr,
      changefreq: 'weekly',
      priority: 0.8,
    });
  }

  // 2. Programmatic State & Stream Listing Pages
  const coreStreams = ['engineering', 'medical', 'management', 'arts-and-science', 'sciences', 'commerce'];

  for (const st of INDIAN_STATES_UTS) {
    const stateSlug = slugifyState(st);
    // State landing page
    allUrls.push({
      loc: `${DEFAULT_SITE_BASE_URL}/colleges/state/${stateSlug}`,
      lastmod: todayStr,
      changefreq: 'weekly',
      priority: 0.8,
    });

    // State + Stream landing pages
    for (const str of coreStreams) {
      allUrls.push({
        loc: `${DEFAULT_SITE_BASE_URL}/colleges/state/${stateSlug}/${str}`,
        lastmod: todayStr,
        changefreq: 'weekly',
        priority: 0.7,
      });
    }
  }

  console.log(`  Added ${allUrls.length} core and programmatic listing URLs.`);

  // 3. Indexable College Detail Pages (from committed JSON or Database fallback)
  let indexableCollegeCount = 0;
  let excludedCount = 0;

  const jsonPath = path.resolve(__dirname, '../../../../frontend/src/data/indexable-colleges.json');
  if (fs.existsSync(jsonPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      for (const col of data) {
        if (!col.slug) continue;
        allUrls.push({
          loc: `${DEFAULT_SITE_BASE_URL}/colleges/${col.slug}`,
          lastmod: col.updated_at || todayStr,
          changefreq: 'weekly',
          priority: col.data_completeness_score >= 80 ? 0.8 : 0.6,
        });
        indexableCollegeCount++;
      }
      console.log(`  Committed JSON loaded: ${indexableCollegeCount} indexable colleges included from ${jsonPath}`);
    } catch (err: any) {
      console.warn(`  [Warning] Could not parse indexable-colleges.json (${err.message}). Falling back to database query.`);
    }
  }

  if (indexableCollegeCount === 0) {
    try {
      const collegeRows = await selectRows<{
        slug: string;
        data_completeness_score: number;
        updated_at?: Date;
      }>(
        sequelize,
        `SELECT slug, data_completeness_score, updated_at
         FROM cf_colleges
         WHERE status = 'active'
         ORDER BY data_completeness_score DESC, latest_nirf_rank ASC NULLS LAST;`
      );

      for (const col of collegeRows) {
        if (isCollegeIndexable(col.data_completeness_score, args.threshold)) {
          const lastmod = col.updated_at
            ? new Date(col.updated_at).toISOString().split('T')[0]
            : todayStr;

          allUrls.push({
            loc: `${DEFAULT_SITE_BASE_URL}/colleges/${col.slug}`,
            lastmod,
            changefreq: 'weekly',
            priority: col.data_completeness_score >= 80 ? 0.8 : 0.6,
          });
          indexableCollegeCount++;
        } else {
          excludedCount++;
        }
      }
      console.log(`  Database queried: ${collegeRows.length} active colleges inspected.`);
      console.log(`  Indexable colleges included (>= ${args.threshold}% completeness): ${indexableCollegeCount}`);
      console.log(`  Thin colleges excluded (< ${args.threshold}% completeness): ${excludedCount}`);
    } catch (err: any) {
      console.warn(`  [Warning] Could not query cf_colleges DB (${err.message}). Generating sitemaps with listing URLs only.`);
    }
  }

  // 4. Chunk URLs into batches of max 5,000 URLs
  const chunks = chunkSitemapUrls(allUrls, MAX_SITEMAP_CHUNK_SIZE);
  console.log(`\n  Total URLs to index : ${allUrls.length}`);
  console.log(`  Total Sitemap Chunks: ${chunks.length}`);

  if (args.dryRun) {
    console.log('\n[Dry Run] No files written to disk.');
    return {
      totalUrls: allUrls.length,
      chunksCount: chunks.length,
      indexableCollegeCount,
      excludedCount,
    };
  }

  // Ensure output directories exist
  const sitemapsSubdir = path.join(args.outDir, 'sitemaps');
  if (!fs.existsSync(sitemapsSubdir)) {
    fs.mkdirSync(sitemapsSubdir, { recursive: true });
  }

  // Write Chunk Files
  const chunkPublicUrls: string[] = [];
  for (let idx = 0; idx < chunks.length; idx++) {
    const chunkNum = idx + 1;
    const chunkFileName = `colleges-${chunkNum}.xml`;
    const chunkFilePath = path.join(sitemapsSubdir, chunkFileName);
    const chunkXml = buildUrlsetXml(chunks[idx]);

    fs.writeFileSync(chunkFilePath, chunkXml, 'utf8');
    chunkPublicUrls.push(`${DEFAULT_SITE_BASE_URL}/sitemaps/${chunkFileName}`);
    console.log(`  ✓ Wrote chunk ${chunkNum}/${chunks.length}: sitemaps/${chunkFileName} (${chunks[idx].length} URLs)`);
  }

  // Write Sitemap Index referencing all chunk files
  // Writing to frontend/public/sitemap-colleges.xml (referenced in robots.txt)
  const indexXml = buildSitemapIndexXml(chunkPublicUrls, todayStr);
  const indexFilePath = path.join(args.outDir, 'sitemap-colleges.xml');
  fs.writeFileSync(indexFilePath, indexXml, 'utf8');
  console.log(`  ✓ Wrote sitemap index: ${indexFilePath}`);

  console.log(`\n======================================================`);
  console.log(`[Sitemap Generator] Complete!`);
  console.log(`  Sitemap Index URL: ${DEFAULT_SITE_BASE_URL}/sitemap-colleges.xml`);
  console.log(`  Total URLs indexed: ${allUrls.length}`);
  console.log(`======================================================\n`);

  return {
    totalUrls: allUrls.length,
    chunksCount: chunks.length,
    indexableCollegeCount,
    excludedCount,
    indexFilePath,
  };
}

// Direct execution guard
if (require.main === module) {
  const cliArgs = parseCliArgs();
  runGenerateSitemaps(cliArgs)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Fatal sitemap generation error:', err);
      process.exit(1);
    });
}
