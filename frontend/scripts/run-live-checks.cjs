const routes = [
  '/',
  '/robots.txt',
  '/sitemap.xml',
  '/exams/jee-main',
  '/papers',
  '/ai-chat',
  '/login',
  '/colleges/transparency',
  '/colleges/predictor',
  '/colleges/aarupadai-veedu-medical-college-and-hospital',
  '/colleges/bogus-slug-xyz-99999'
];

const uas = [
  { name: 'Plain UA', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36' },
  { name: 'Googlebot', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }
];

async function checkRoute(r, uaObj) {
  const url = 'https://careerpilot.software' + r;
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': uaObj.ua },
      signal: AbortSignal.timeout(15000)
    });
    const text = await res.text();
    const xRobots = res.headers.get('x-robots-tag') || '-';
    const metaRobotsMatch = text.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i);
    const metaRobots = metaRobotsMatch ? metaRobotsMatch[1] : '-';
    const canonicalMatch = text.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
    const canonical = canonicalMatch ? canonicalMatch[1] : '-';
    
    return {
      route: r,
      ua: uaObj.name,
      status: res.status,
      xRobots,
      metaRobots,
      canonical,
      finalUrl: res.url
    };
  } catch(e) {
    return {
      route: r,
      ua: uaObj.name,
      status: 'ERR (' + e.message + ')',
      xRobots: '-',
      metaRobots: '-',
      canonical: '-',
      finalUrl: url
    };
  }
}

async function run() {
  console.log('=== ITEM 6: LIVE CHECKS ACROSS PLAIN UA & GOOGLEBOT ===');
  for (const ua of uas) {
    console.log('\n--- User-Agent: ' + ua.name + ' ---');
    console.log('| Route | Status | X-Robots-Tag | meta robots | canonical | final URL |');
    console.log('|---|---|---|---|---|---|');
    for (const r of routes) {
      const res = await checkRoute(r, ua);
      console.log(`| ${res.route} | ${res.status} | ${res.xRobots} | ${res.metaRobots} | ${res.canonical} | ${res.finalUrl} |`);
    }
  }
}
run();
