import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

function computeSha256(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  try {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      const fullPath = path.join(dirPath, file);
      if (fs.statSync(fullPath).isDirectory()) {
        getAllFiles(fullPath, arrayOfFiles);
      } else {
        if (!file.startsWith('.')) {
          arrayOfFiles.push(fullPath);
        }
      }
    }
  } catch {}
  return arrayOfFiles;
}

function findMatchingFile(sourceName: string, academicYear: string | null, importsDir: string): string | null {
  const norm = sourceName.toLowerCase();
  let subDir = '';

  if (norm.includes('josaa')) subDir = 'josaa';
  else if (norm.includes('mcc') || norm.includes('medical counselling committee')) subDir = 'mcc';
  else if (norm.includes('aicte') && norm.includes('extension')) subDir = 'aicte';
  else if (norm.includes('aicte')) subDir = 'aicte';
  else if (norm.includes('nirf dcs')) subDir = 'nirf_dcs';
  else if (norm.includes('nirf')) subDir = 'nirf';
  else if (norm.includes('naac') || norm.includes('nba')) subDir = 'accreditation';
  else if (norm.includes('ugc') || norm.includes('nmc') || norm.includes('fake')) subDir = 'recognition';
  else if (norm.includes('cuet')) subDir = 'cuet';
  else if (norm.includes('clat') || norm.includes('ailet') || norm.includes('bar council') || norm.includes('nlu')) subDir = 'law';
  else if (norm.includes('fee regulatory') || norm.includes('fees')) subDir = 'fees';
  else if (norm.includes('maha-neet') || (norm.includes('maharashtra') && norm.includes('neet'))) subDir = 'maharashtra_medical';
  else if (norm.includes('mht-cet') || norm.includes('maharashtra')) subDir = 'maharashtra';
  else if (norm.includes('kea-neet') || (norm.includes('karnataka') && norm.includes('neet'))) subDir = 'karnataka_medical';
  else if (norm.includes('kcet') || norm.includes('karnataka')) subDir = 'karnataka';
  else if (norm.includes('tndme-neet') || (norm.includes('tamil nadu') && norm.includes('neet'))) subDir = 'tamil_nadu_medical';
  else if (norm.includes('tnea') || norm.includes('tamil nadu')) subDir = 'tamil_nadu';
  else if (norm.includes('wbjee') || norm.includes('west bengal')) subDir = 'west_bengal';
  else if (norm.includes('uptac') || norm.includes('uttar pradesh')) subDir = 'uttar_pradesh';

  if (!subDir) return null;

  const targetDir = path.join(importsDir, subDir);
  if (!fs.existsSync(targetDir)) return null;

  const allFiles = getAllFiles(targetDir);
  if (allFiles.length === 0) return null;

  // If specific academic year is provided, match that year
  if (academicYear) {
    const yrMatch = allFiles.find(f => f.includes(academicYear));
    if (yrMatch) return yrMatch;
  }

  // If name has specific keywords like clat, ailet, etc.
  if (norm.includes('ailet')) {
    const m = allFiles.find(f => path.basename(f).toLowerCase().includes('ailet'));
    if (m) return m;
  }
  if (norm.includes('clat')) {
    const m = allFiles.find(f => path.basename(f).toLowerCase().includes('clat'));
    if (m) return m;
  }

  // Filter out review or log files, prefer raw data
  const rawFile = allFiles.find(f => f.includes('raw') && !f.includes('summary') && !f.includes('stats'));
  if (rawFile) return rawFile;

  return allFiles[0];
}

async function main() {
  const client = new Client({
    host: '127.0.0.1',
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'carrierpilot_dev'
  });

  await client.connect();

  const repoRoot = path.resolve(__dirname, '../../../../');
  const importsDir = path.join(repoRoot, 'docs/college-finder/imports');

  console.log('=== CF_SOURCES CHECKSUM POPULATION (RECURSIVE) ===');
  console.log(`Imports directory: ${importsDir}`);

  const sourcesRes = await client.query(`
    SELECT id, source_name, document_type, academic_year, file_checksum
    FROM cf_sources
    ORDER BY source_name;
  `);

  let updatedChecksumCount = 0;
  let markedUnavailableCount = 0;

  for (const src of sourcesRes.rows) {
    const localFile = findMatchingFile(src.source_name, src.academic_year, importsDir);

    let newChecksum = '';
    let statusNote = '';

    if (localFile && fs.existsSync(localFile)) {
      const sha256 = computeSha256(localFile);
      newChecksum = sha256;
      statusNote = `FOUND: ${path.relative(repoRoot, localFile)}`;
      updatedChecksumCount++;
    } else {
      newChecksum = 'checksum_unavailable';
      statusNote = 'NOT PRESERVED LOCALLY -> checksum_unavailable';
      markedUnavailableCount++;
    }

    await client.query(`
      UPDATE cf_sources
      SET file_checksum = $1, updated_at = NOW()
      WHERE id = $2;
    `, [newChecksum, src.id]);

    console.log(`✓ [${src.source_name.substring(0, 36).padEnd(36)}] -> ${newChecksum.substring(0, 16)}... | ${statusNote}`);
  }

  console.log('\n=== FINAL CHECKSUM AUDIT SUMMARY ===');
  console.log(`Total cf_sources rows: ${sourcesRes.rows.length}`);
  console.log(`Sources with computed SHA-256: ${updatedChecksumCount}`);
  console.log(`Sources marked 'checksum_unavailable': ${markedUnavailableCount}`);

  const finalSummary = await client.query(`
    SELECT 
      count(CASE WHEN file_checksum = 'checksum_unavailable' THEN 1 END) as unavailable_count,
      count(CASE WHEN file_checksum != 'checksum_unavailable' AND file_checksum IS NOT NULL THEN 1 END) as sha256_count,
      count(CASE WHEN file_checksum IS NULL THEN 1 END) as null_count,
      count(*) as total_sources
    FROM cf_sources;
  `);
  console.table(finalSummary.rows);

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
