/**
 * JoSAA 2025 Archive Polite Fetcher
 *
 * Fetches JoSAA 2025 Rounds 1 through 6 from:
 * https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx
 *
 * Rules:
 * - Single connection
 * - >= 3500ms delay between consecutive requests
 * - Stop immediately on non-200 response, CAPTCHA, or error
 * - Save raw responses into docs/college-finder/imports/josaa/raw/2025/
 * - Compute and display SHA-256 and byte sizes
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import querystring from 'querystring';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config({ path: path.join(__dirname, '../../../../.env') });
const devEnvLocal = path.join(__dirname, '../../.env.dev');
const devEnvRoot = path.join(__dirname, '../../../../.env.dev');
if (fs.existsSync(devEnvLocal)) dotenv.config({ path: devEnvLocal, override: true });
else if (fs.existsSync(devEnvRoot)) dotenv.config({ path: devEnvRoot, override: true });

const ARCHIVE_URL = 'https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx';
const OUTPUT_DIR = path.resolve(process.cwd(), 'docs/college-finder/imports/josaa/raw/2025');

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(
  url: string,
  cookies?: string
): Promise<{ status: number; body: string; headers: any; cookie?: string }> {
  return new Promise((resolve, reject) => {
    https.get(
      url,
      {
        headers: {
          'User-Agent': 'CarrierPilot-Research-Bot/2.0 (+https://careerpilot.software/bot)',
          Accept: 'text/html,application/xhtml+xml',
          ...(cookies ? { Cookie: cookies } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () =>
          resolve({
            status: res.statusCode || 0,
            body: data,
            headers: res.headers,
            cookie: res.headers['set-cookie'] ? res.headers['set-cookie'].join('; ') : cookies,
          })
        );
        res.on('error', reject);
      }
    );
  });
}

async function postForm(
  url: string,
  params: Record<string, string>,
  cookies?: string
): Promise<{ status: number; body: string; headers: any; cookie?: string }> {
  return new Promise((resolve, reject) => {
    const postData = querystring.stringify(params);
    const u = new URL(url);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': Buffer.byteLength(postData),
          'User-Agent': 'CarrierPilot-Research-Bot/2.0 (+https://careerpilot.software/bot)',
          Accept: 'text/html,application/xhtml+xml',
          ...(cookies ? { Cookie: cookies } : {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () =>
          resolve({
            status: res.statusCode || 0,
            body: data,
            headers: res.headers,
            cookie: res.headers['set-cookie'] ? res.headers['set-cookie'].join('; ') : cookies,
          })
        );
        res.on('error', reject);
      }
    );
    req.write(postData);
    req.end();
  });
}

function extractState(html: string) {
  const vs = html.match(/name="__VIEWSTATE" id="__VIEWSTATE" value="([^"]*)"/)?.[1] || '';
  const vsg = html.match(/name="__VIEWSTATEGENERATOR" id="__VIEWSTATEGENERATOR" value="([^"]*)"/)?.[1] || '';
  const ev = html.match(/name="__EVENTVALIDATION" id="__EVENTVALIDATION" value="([^"]*)"/)?.[1] || '';
  return { vs, vsg, ev };
}

export async function fetchArchive2025Round(round: number): Promise<{ filePath: string; sha256: string; size: number; rows: number }> {
  const outputFile = path.join(OUTPUT_DIR, `josaa_2025_round_${round}.html`);

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  if (fs.existsSync(outputFile)) {
    const content = fs.readFileSync(outputFile, 'utf8');
    const sha256 = crypto.createHash('sha256').update(content).digest('hex');
    const size = Buffer.byteLength(content, 'utf8');
    const rows = [...content.matchAll(/<tr[^>]*>/gi)].length;
    console.log(`📁 Cached file already exists for 2025 Round ${round}: ${outputFile}`);
    console.log(`   SHA-256: ${sha256}, Size: ${size} bytes, Table rows: ${rows}`);
    return { filePath: outputFile, sha256, size, rows };
  }

  console.log(`\n🌐 [Polite Archive Fetcher] Fetching JoSAA 2025 Round ${round}...`);

  // Step 1: Initial GET
  console.log('   Step 1/6: GET initial archive page...');
  const res0 = await fetchPage(ARCHIVE_URL);
  if (res0.status !== 200) throw new Error(`Non-200 on initial GET: ${res0.status}`);
  let state = extractState(res0.body);
  let cookies = res0.cookie;
  await sleep(3500);

  // Step 2: Post ddlYear = 2025
  console.log('   Step 2/6: Post ddlYear = 2025...');
  const res1 = await postForm(
    ARCHIVE_URL,
    {
      __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlYear',
      __EVENTARGUMENT: '',
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': '2025',
    },
    cookies
  );
  if (res1.status !== 200) throw new Error(`Non-200 on Step 2 (Year 2025): ${res1.status}`);
  state = extractState(res1.body);
  if (res1.cookie) cookies = res1.cookie;
  await sleep(3500);

  // Step 3: Post ddlroundno = round
  console.log(`   Step 3/6: Post ddlroundno = ${round}...`);
  const res2 = await postForm(
    ARCHIVE_URL,
    {
      __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlroundno',
      __EVENTARGUMENT: '',
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': '2025',
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
    },
    cookies
  );
  if (res2.status !== 200) throw new Error(`Non-200 on Step 3 (Round ${round}): ${res2.status}`);
  state = extractState(res2.body);
  if (res2.cookie) cookies = res2.cookie;
  await sleep(3500);

  // Step 4: Post ddlInstype = ALL
  console.log('   Step 4/6: Post ddlInstype = ALL...');
  const res3 = await postForm(
    ARCHIVE_URL,
    {
      __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlInstype',
      __EVENTARGUMENT: '',
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': '2025',
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
    },
    cookies
  );
  if (res3.status !== 200) throw new Error(`Non-200 on Step 4 (Instype ALL): ${res3.status}`);
  state = extractState(res3.body);
  if (res3.cookie) cookies = res3.cookie;
  await sleep(3500);

  // Step 5: Post ddlInstitute = ALL
  console.log('   Step 5/6: Post ddlInstitute = ALL...');
  const res4 = await postForm(
    ARCHIVE_URL,
    {
      __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlInstitute',
      __EVENTARGUMENT: '',
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': '2025',
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
    },
    cookies
  );
  if (res4.status !== 200) throw new Error(`Non-200 on Step 5 (Institute ALL): ${res4.status}`);
  state = extractState(res4.body);
  if (res4.cookie) cookies = res4.cookie;
  await sleep(3500);

  // Step 6: Post ddlBranch = ALL
  console.log('   Step 6/6: Post ddlBranch = ALL and Submit...');
  const res5 = await postForm(
    ARCHIVE_URL,
    {
      __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlBranch',
      __EVENTARGUMENT: '',
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': '2025',
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlBranch': 'ALL',
    },
    cookies
  );
  if (res5.status !== 200) throw new Error(`Non-200 on Step 6 (Branch ALL): ${res5.status}`);
  state = extractState(res5.body);
  if (res5.cookie) cookies = res5.cookie;
  await sleep(3500);

  // Final Submit
  console.log('   Submitting with btnSubmit...');
  const resFinal = await postForm(
    ARCHIVE_URL,
    {
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': '2025',
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlBranch': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlSeatType': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookies
  );
  if (resFinal.status !== 200) throw new Error(`Non-200 on Final Submit: ${resFinal.status}`);
  if (!resFinal.body.includes('GridView1') || resFinal.body.length < 50000) {
    throw new Error(`Invalid response or missing GridView1 for 2025 Round ${round}. Body length: ${resFinal.body.length}`);
  }

  fs.writeFileSync(outputFile, resFinal.body, 'utf8');
  const sha256 = crypto.createHash('sha256').update(resFinal.body).digest('hex');
  const size = Buffer.byteLength(resFinal.body, 'utf8');
  const rows = [...resFinal.body.matchAll(/<tr[^>]*>/gi)].length;

  console.log(`✅ Successfully fetched 2025 Round ${round}:`);
  console.log(`   Path: ${outputFile}`);
  console.log(`   SHA-256: ${sha256}`);
  console.log(`   Size: ${size} bytes (${(size / (1024 * 1024)).toFixed(2)} MB)`);
  console.log(`   Table rows: ${rows}\n`);

  return { filePath: outputFile, sha256, size, rows };
}

async function fetchAll2025() {
  console.log('🚀 Starting Polite Fetcher for JoSAA 2025 (Rounds 1 to 6)...');
  const results = [];
  for (let r = 1; r <= 6; r++) {
    const res = await fetchArchive2025Round(r);
    results.push({ round: r, ...res });
    if (r < 6) {
      console.log(`⏳ Waiting 5 seconds before next round...`);
      await sleep(5000);
    }
  }

  console.log('\n📊 Summary of JoSAA 2025 Archived Files:');
  console.table(
    results.map((r) => ({
      Round: r.round,
      File: path.basename(r.filePath),
      'SHA-256': r.sha256.substring(0, 16) + '...',
      'Size (MB)': (r.size / (1024 * 1024)).toFixed(2),
      'Table Rows': r.rows,
    }))
  );
}

if (require.main === module) {
  fetchAll2025().catch((err) => {
    console.error('❌ Fetch failed:', err);
    process.exit(1);
  });
}
