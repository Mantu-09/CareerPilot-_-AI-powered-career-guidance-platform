import https from 'https';
import querystring from 'querystring';

const ARCHIVE_URL = 'https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx';

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractState(html: string) {
  const vs = html.match(/name="__VIEWSTATE" id="__VIEWSTATE" value="([^"]*)"/)?.[1] || '';
  const vsg = html.match(/name="__VIEWSTATEGENERATOR" id="__VIEWSTATEGENERATOR" value="([^"]*)"/)?.[1] || '';
  const ev = html.match(/name="__EVENTVALIDATION" id="__EVENTVALIDATION" value="([^"]*)"/)?.[1] || '';
  return { vs, vsg, ev };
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
          })
        );
        res.on('error', reject);
      }
    );
  });
}

async function postForm(url: string, params: Record<string, string>, cookies?: string): Promise<{ status: number; body: string; cookie?: string }> {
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
          })
        );
        res.on('error', reject);
      }
    );
    req.write(postData);
    req.end();
  });
}

async function checkYearRounds(year: number) {
  console.log(`\n🔍 Checking available rounds for year ${year}...`);
  const initial = await fetchPage(ARCHIVE_URL);
  await sleep(3500);

  const state = extractState(initial.body);
  const res = await postForm(
    ARCHIVE_URL,
    {
      __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlYear',
      __EVENTARGUMENT: '',
      __VIEWSTATE: state.vs,
      __VIEWSTATEGENERATOR: state.vsg,
      __EVENTVALIDATION: state.ev,
      'ctl00$ContentPlaceHolder1$ddlYear': String(year),
    },
    initial.cookie
  );

  const roundSelectMatch = res.body.match(/<select[^>]*name="ctl00\$ContentPlaceHolder1\$ddlroundno"[^>]*>([\s\S]*?)<\/select>/i);
  if (roundSelectMatch) {
    const options = [...roundSelectMatch[1].matchAll(/<option[^>]*value="([^"]*)"[^>]*>([\s\S]*?)<\/option>/gi)].map((m) => ({
      value: m[1],
      text: m[2].trim(),
    }));
    console.log(`Rounds for ${year}:`, options);
    return options.filter((o) => o.value !== '0').map((o) => parseInt(o.value, 10));
  } else {
    console.log(`No ddlroundno found for ${year}`);
    return [];
  }
}

async function main() {
  const r2024 = await checkYearRounds(2024);
  await sleep(4000);
  const r2023 = await checkYearRounds(2023);
  await sleep(4000);
  const r2022 = await checkYearRounds(2022);

  console.log('\nSummary of rounds:');
  console.log(`2024: ${r2024.join(', ')}`);
  console.log(`2023: ${r2023.join(', ')}`);
  console.log(`2022: ${r2022.join(', ')}`);
}

main().catch(console.error);
