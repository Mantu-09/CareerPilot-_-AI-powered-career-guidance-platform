import https from 'https';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import querystring from 'querystring';

const TARGET_URL = 'https://josaa.admissions.nic.in/Applicant/SeatAllotmentResult/currentorcr.aspx';
const OUTPUT_DIR = path.resolve(process.cwd(), 'docs/college-finder/imports/josaa/raw/2026');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'josaa_2026_round_1.html');

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchPage(url: string, cookies?: string): Promise<{ body: string; cookie?: string }> {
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
            body: data,
            cookie: res.headers['set-cookie'] ? res.headers['set-cookie'].join('; ') : undefined,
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

async function main() {
  console.log('--- JoSAA 2026 Round 1 Official Fetcher ---');
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  console.log('1. Fetching initial page...');
  const init = await fetchPage(TARGET_URL);
  let s = extractState(init.body);
  const cookie = init.cookie;
  await sleep(2000);

  console.log('2. Submitting Round 1...');
  let res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': '1',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  s = extractState(res.body);
  await sleep(2000);

  console.log('3. Submitting Institute Type = ALL...');
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': '1',
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  s = extractState(res.body);
  await sleep(2000);

  console.log('4. Submitting Institute = ALL...');
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': '1',
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  s = extractState(res.body);
  await sleep(2000);

  console.log('5. Submitting Branch = ALL...');
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': '1',
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlBranch': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );
  s = extractState(res.body);
  await sleep(2000);

  console.log('6. Submitting Seat Type = ALL (Final Results Table)...');
  res = await postForm(
    TARGET_URL,
    {
      __VIEWSTATE: s.vs,
      __VIEWSTATEGENERATOR: s.vsg,
      __EVENTVALIDATION: s.ev,
      'ctl00$ContentPlaceHolder1$ddlroundno': '1',
      'ctl00$ContentPlaceHolder1$ddlInstype': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlInstitute': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlBranch': 'ALL',
      'ctl00$ContentPlaceHolder1$ddlSeattype': 'ALL',
      'ctl00$ContentPlaceHolder1$btnSubmit': 'Submit',
    },
    cookie,
  );

  console.log('7. Verifying response content...');
  if (!res.body.includes('GridView1') || res.body.length < 100000) {
    throw new Error(`Failed to retrieve results table. Response length: ${res.body.length}`);
  }

  fs.writeFileSync(OUTPUT_FILE, res.body, 'utf8');

  const hash = crypto.createHash('sha256').update(res.body).digest('hex');
  const sizeBytes = Buffer.byteLength(res.body, 'utf8');
  const tableRows = [...res.body.matchAll(/<tr[^>]*>/gi)].length;

  console.log(`✅ Saved official JoSAA 2026 Round 1 data to: ${OUTPUT_FILE}`);
  console.log(`   SHA-256: ${hash}`);
  console.log(`   Size: ${sizeBytes} bytes (${(sizeBytes / (1024 * 1024)).toFixed(2)} MB)`);
  console.log(`   Total Table Rows: ${tableRows}`);
}

main().catch((err) => {
  console.error('Fetch error:', err);
  process.exit(1);
});
