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

const TARGET_URL = 'https://josaa.admissions.nic.in/Applicant/SeatAllotmentResult/currentorcr.aspx';
const OUTPUT_DIR = path.resolve(process.cwd(), 'docs/college-finder/imports/josaa/raw/2026');

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(url: string, cookies?: string): Promise<{ status: number; body: string; cookie?: string }> {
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
            cookie: res.headers['set-cookie'] ? res.headers['set-cookie'].join('; ') : cookies,
          }),
        );
        res.on('error', reject);
      },
    );
  });
}

async function postForm(
  url: string,
  params: Record<string, string>,
  cookies?: string,
): Promise<{ status: number; body: string; cookie?: string }> {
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
            cookie: res.headers['set-cookie'] ? res.headers['set-cookie'].join('; ') : cookies,
          }),
        );
        res.on('error', reject);
      },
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

export async function fetchRound(round: number): Promise<string> {
  const isEnabled = process.env.CF_JOSAA_FETCH_ENABLED === 'true' || process.argv.includes('--allow-fetch');
  if (!isEnabled) {
    throw new Error(
      'Fetching is disabled. Set CF_JOSAA_FETCH_ENABLED=true or pass --allow-fetch to allow authorized dev fetching.'
    );
  }

  const outputFile = path.join(OUTPUT_DIR, `josaa_2026_round_${round}.html`);
  if (fs.existsSync(outputFile)) {
    console.log(`📁 Cached file already exists for 2026 Round ${round}: ${outputFile}`);
    return outputFile;
  }

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log(`\n🌐 [Polite Fetcher] Starting fetch for JoSAA 2026 Round ${round}...`);
  console.log(`   Rate limit: ≥ 3.5s per request`);

  // Step 1: GET initial page
  const init = await fetchPage(TARGET_URL);
  if (init.status !== 200) {
    throw new Error(`Non-200 response on initial GET: ${init.status}`);
  }
  let s = extractState(init.body);
  const cookie = init.cookie;
  await sleep(3500);

  // Step 2: Post Round
  console.log(`   Step 1/5: Selecting Round ${round}...`);
  let res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  if (res.status !== 200) throw new Error(`Non-200 on Step 2 (Round): ${res.status}`);
  s = extractState(res.body);
  await sleep(3500);

  // Step 3: Institute Type = ALL
  console.log(`   Step 2/5: Selecting Institute Type = ALL...`);
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  if (res.status !== 200) throw new Error(`Non-200 on Step 3 (InstType): ${res.status}`);
  s = extractState(res.body);
  await sleep(3500);

  // Step 4: Institute = ALL
  console.log(`   Step 3/5: Selecting Institute = ALL...`);
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  if (res.status !== 200) throw new Error(`Non-200 on Step 4 (Institute): ${res.status}`);
  s = extractState(res.body);
  await sleep(3500);

  // Step 5: Branch = ALL
  console.log(`   Step 4/5: Selecting Branch = ALL...`);
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlBranch': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  if (res.status !== 200) throw new Error(`Non-200 on Step 5 (Branch): ${res.status}`);
  s = extractState(res.body);
  await sleep(3500);

  // Step 6: Seat Type = ALL (Final Results Table)
  console.log(`   Step 5/5: Selecting Seat Type = ALL (Final Results)...`);
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': String(round),
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlBranch': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlSeattype': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  if (res.status !== 200) throw new Error(`Non-200 on Step 6 (Final): ${res.status}`);

  if (!res.body.includes('GridView1') || res.body.length < 100000) {
    throw new Error(`Failed to retrieve results table for Round ${round}. Response length: ${res.body.length}`);
  }

  fs.writeFileSync(outputFile, res.body, 'utf8');

  const hash = crypto.createHash('sha256').update(res.body).digest('hex');
  const sizeBytes = Buffer.byteLength(res.body, 'utf8');
  const tableRows = [...res.body.matchAll(/<tr[^>]*>/gi)].length;

  console.log(`✅ Fetched and saved Round ${round} table:`);
  console.log(`   Path: ${outputFile}`);
  console.log(`   SHA-256: ${hash}`);
  console.log(`   Size: ${sizeBytes} bytes (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB)`);
  console.log(`   Total Table Rows: ${tableRows}\n`);

  return outputFile;
}

if (require.main === module) {
  const roundArg = parseInt(process.argv[2] || '2', 10);
  fetchRound(roundArg).catch((err) => {
    console.error(`❌ Fetch failed for Round ${roundArg}:`, err);
    process.exit(1);
  });
}
