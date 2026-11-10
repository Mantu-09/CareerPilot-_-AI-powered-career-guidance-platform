/**
 * College Finder — JoSAA Seat Matrix Archiver & Ingestor (Phase 6 Task 5)
 *
 * Fetches the complete official JoSAA Seat Matrix HTML table,
 * archives it with SHA-256 checksum, and ingests seat intake into cf_programs.
 */

process.env.CF_DB_BOOTSTRAP = 'true';

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { sequelize } from '../../src/config/database';
import { assertAllowedDb, execStatement, withRetry } from '../../src/models/college-finder/db-helpers';
import { CfSource } from '../../src/models/college-finder/CfSource.model';
import { CfImportRun } from '../../src/models/college-finder/CfImportRun.model';
import { CfImportRawFile } from '../../src/models/college-finder/CfImportRawFile.model';

async function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

export async function archiveJosaaSeatMatrix(year: number = 2026): Promise<{ filePath: string; sha256: string; html: string }> {
  const targetDir = path.resolve(__dirname, `../../../../docs/college-finder/imports/josaa/seat_matrix/${year}`);
  fs.mkdirSync(targetDir, { recursive: true });
  const targetFile = path.join(targetDir, `josaa_seat_matrix_${year}.html`);

  if (fs.existsSync(targetFile)) {
    console.log(`Using existing archived JoSAA seat matrix at: ${targetFile}`);
    const html = fs.readFileSync(targetFile, 'utf8');
    const sha256 = crypto.createHash('sha256').update(html).digest('hex');
    return { filePath: targetFile, sha256, html };
  }

  console.log(`Step 1: Fetching ViewState from JoSAA Seat Matrix portal...`);
  const getRes = await fetch('https://josaa.admissions.nic.in/applicant/seatmatrix/seatmatrixinfo.aspx', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
  });

  const getHtml = await getRes.text();
  const cookies = getRes.headers.get('set-cookie') || '';

  const vsMatch = getHtml.match(/id="__VIEWSTATE"\s+value="([^"]+)"/);
  const vsgMatch = getHtml.match(/id="__VIEWSTATEGENERATOR"\s+value="([^"]+)"/);
  const evMatch = getHtml.match(/id="__EVENTVALIDATION"\s+value="([^"]+)"/);

  if (!vsMatch) {
    throw new Error('Failed to extract ASP.NET __VIEWSTATE from JoSAA seat matrix page');
  }

  console.log(`Polite interval: waiting 4.0s before POST...`);
  await sleep(4000);

  const bodyParams = new URLSearchParams();
  bodyParams.append('__VIEWSTATE', vsMatch[1]);
  if (vsgMatch) bodyParams.append('__VIEWSTATEGENERATOR', vsgMatch[1]);
  if (evMatch) bodyParams.append('__EVENTVALIDATION', evMatch[1]);
  bodyParams.append('ctl00$ContentPlaceHolder1$ddlInstType', '0'); // ALL
  bodyParams.append('ctl00$ContentPlaceHolder1$ddlInstitute', '0'); // ALL
  bodyParams.append('ctl00$ContentPlaceHolder1$ddlBranch', '0'); // ALL
  bodyParams.append('ctl00$ContentPlaceHolder1$btnSubmit', 'Submit');

  console.log(`Step 2: Submitting query for complete institutional seat matrix...`);
  const postRes = await fetch('https://josaa.admissions.nic.in/applicant/seatmatrix/seatmatrixinfo.aspx', {
    method: 'POST',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Referer': 'https://josaa.admissions.nic.in/applicant/seatmatrix/seatmatrixinfo.aspx',
      'Cookie': cookies,
    },
    body: bodyParams.toString(),
  });

  if (postRes.status !== 200) {
    throw new Error(`JoSAA seat matrix returned HTTP ${postRes.status}`);
  }

  const postHtml = await postRes.text();
  const sha256 = crypto.createHash('sha256').update(postHtml).digest('hex');

  fs.writeFileSync(targetFile, postHtml, 'utf8');
  console.log(`Archived JoSAA ${year} seat matrix: ${postHtml.length} bytes, SHA-256: ${sha256}`);

  return { filePath: targetFile, sha256, html: postHtml };
}

async function main() {
  await assertAllowedDb('archiveJosaaSeatMatrix', sequelize);
  const res = await archiveJosaaSeatMatrix(2026);
  console.log(`Done. Saved at ${res.filePath}`);
  process.exit(0);
}

if (require.main === module) {
  main().catch(err => {
    console.error('Archiving error:', err);
    process.exit(1);
  });
}
