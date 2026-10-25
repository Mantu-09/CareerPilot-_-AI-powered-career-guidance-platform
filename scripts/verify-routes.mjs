import fs from 'fs';
import path from 'path';

const isStaticMode = process.argv[2] === 'static';
const targetBase = (!isStaticMode && process.argv[2]) ? process.argv[2].replace(/\/+$/, '') : 'https://careerpilot.software';
console.log(`\n======================================================================`);
console.log(`--- Route Verification Audit against: ${isStaticMode ? 'Local Static Build (frontend/build)' : targetBase} ---`);
console.log(`======================================================================\n`);

// 1. Static vercel.json Verification
console.log('--- Static vercel.json Verification ---');
let vercel;
try {
  vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  console.log('✅ vercel.json parsed successfully.');
  
  const redirects = vercel.redirects || [];
  const hasPrivacy = redirects.find(r => r.source === '/privacy' && r.destination === '/privacy-policy');
  const hasDmca = redirects.find(r => r.source === '/dmca' && r.destination === '/copyright');
  
  if (hasPrivacy) console.log('✅ PASS: /privacy -> /privacy-policy redirect configured');
  else console.error('❌ FAIL: /privacy redirect missing in vercel.json');
  
  if (hasDmca) console.log('✅ PASS: /dmca -> /copyright redirect configured');
  else console.error('❌ FAIL: /dmca redirect missing in vercel.json');
} catch (e) {
  console.error('❌ Failed to parse vercel.json:', e.message);
}

// 2. Dynamic Route Verification
const testRoutes = [
  { path: '/', expectedStatus: 200 },
  { path: '/about', expectedStatus: 200 },
  { path: '/contact', expectedStatus: 200 },
  { path: '/privacy-policy', expectedStatus: 200 },
  { path: '/terms', expectedStatus: 200 },
  { path: '/disclaimer', expectedStatus: 200 },
  { path: '/cookie-policy', expectedStatus: 200 },
  { path: '/copyright', expectedStatus: 200 },
  { path: '/guides', expectedStatus: 200 },
  { path: '/guides/choose-stream-after-class-10', expectedStatus: 200 },
  { path: '/papers', expectedStatus: 200 },
  { path: '/papers/jee', expectedStatus: 200 },
  { path: '/notes', expectedStatus: 200 },
  { path: '/notes/jee', expectedStatus: 200 },
  { path: '/jobs', expectedStatus: 200 },
  { path: '/exam-calendar', expectedStatus: 200 },
  { path: '/coaching', expectedStatus: 200 },
  { path: '/home-tutors', expectedStatus: 200 },
  { path: '/accommodation', expectedStatus: 200 },
  { path: '/paper-requests', expectedStatus: 200 },
  { path: '/privacy', expectedRedirect: '/privacy-policy' },
  { path: '/dmca', expectedRedirect: '/copyright' },
  { path: '/papers/fake-id-123', expectedStatus: 404 }
];

console.log(isStaticMode ? '\n--- Static Build Route Tests ---' : '\n--- Dynamic Route Tests ---');
let allPass = true;

(async () => {
  if (isStaticMode) {
    const buildDir = path.resolve('frontend/build');
    const redirects = vercel?.redirects || [];

    for (const r of testRoutes) {
      if (r.expectedRedirect) {
        const found = redirects.find(red => red.source === r.path && red.destination === r.expectedRedirect);
        if (found) {
          console.log(`✅ [Redirect] ${r.path.padEnd(25)} -> Configured in vercel.json to ${r.expectedRedirect}`);
        } else {
          console.log(`❌ [Redirect] ${r.path.padEnd(25)} Missing in vercel.json (expected ${r.expectedRedirect})`);
          allPass = false;
        }
      } else if (r.expectedStatus === 200) {
        const rel = r.path === '/' ? 'index.html' : path.join(r.path.replace(/^\//, ''), 'index.html');
        const full = path.join(buildDir, rel);
        if (fs.existsSync(full)) {
          const stats = fs.statSync(full);
          const raw = fs.readFileSync(full, 'utf8');
          const words = (raw.replace(/<[^>]+>/g, ' ').match(/\b[a-zA-Z0-9_\-']+\b/g) || []).length;
          console.log(`✅ [200] ${r.path.padEnd(25)} OK (Static file: ${stats.size} bytes, ${words} words)`);
        } else {
          console.log(`❌ [404] ${r.path.padEnd(25)} Missing prerendered file at: ${full}`);
          allPass = false;
        }
      } else if (r.expectedStatus === 404) {
        const rel = path.join(r.path.replace(/^\//, ''), 'index.html');
        const full = path.join(buildDir, rel);
        if (!fs.existsSync(full)) {
          console.log(`✅ [404] ${r.path.padEnd(25)} OK (Route is non-static / properly 404)`);
        } else {
          console.log(`❌ [200] ${r.path.padEnd(25)} Unexpected static file exists for 404 route: ${full}`);
          allPass = false;
        }
      }
    }

    // 3. Static Sitemap validation
    console.log('\n--- Sitemap Verification (frontend/build/sitemap.xml) ---');
    try {
      const sitemapPath = path.join(buildDir, 'sitemap.xml');
      if (fs.existsSync(sitemapPath)) {
        const xml = fs.readFileSync(sitemapPath, 'utf8');
        const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
        console.log(`✅ sitemap.xml loaded successfully from build. Total URLs: ${urls.length}`);
        const thinUrls = urls.filter(u => u.includes('/papers/') || u.includes('/notes/'));
        if (thinUrls.length === 0) {
          console.log(`✅ PASS: No thin subroutes (/papers/*, /notes/*) found in sitemap.`);
        } else {
          console.log(`❌ FAIL: Thin subroutes still present in sitemap: ${thinUrls.join(', ')}`);
          allPass = false;
        }

        // Verify each sitemap URL has >= 300 words
        let thinSitemapUrl = 0;
        for (const u of urls) {
          const urlPath = new URL(u).pathname;
          const rel = urlPath === '/' ? 'index.html' : path.join(urlPath.replace(/^\//, ''), 'index.html');
          const full = path.join(buildDir, rel);
          if (fs.existsSync(full)) {
            const raw = fs.readFileSync(full, 'utf8');
            const words = (raw.replace(/<[^>]+>/g, ' ').match(/\b[a-zA-Z0-9_\-']+\b/g) || []).length;
            if (words < 300) {
              console.log(`❌ [Thin] ${urlPath} has only ${words} words (< 300 threshold)`);
              thinSitemapUrl++;
              allPass = false;
            }
          } else {
            console.log(`❌ [Missing] Sitemap URL has no static build file: ${urlPath}`);
            thinSitemapUrl++;
            allPass = false;
          }
        }
        if (thinSitemapUrl === 0) {
          console.log(`✅ PASS: Every URL in sitemap.xml corresponds to a built page with >= 300 words.`);
        }
      } else {
        console.log(`❌ Missing sitemap.xml in frontend/build/`);
        allPass = false;
      }
    } catch (err) {
      console.log(`❌ Error checking sitemap: ${err.message}`);
      allPass = false;
    }
  } else {
    for (const r of testRoutes) {
      const url = `${targetBase}${r.path}`;
      let resp = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          resp = await fetch(url, { redirect: 'manual' });
          break;
        } catch (err) {
          lastErr = err;
          await new Promise(res => setTimeout(res, 500));
        }
      }

      if (!resp) {
        console.log(`❌ [ERR] ${r.path.padEnd(25)} Failed fetch: ${lastErr?.message}`);
        allPass = false;
        continue;
      }
      if (r.expectedRedirect) {
        const loc = resp.headers.get('location') || '';
        const isMatch = (resp.status === 307 || resp.status === 308 || resp.status === 301 || resp.status === 302) && loc.includes(r.expectedRedirect);
        if (isMatch) {
          console.log(`✅ [${resp.status}] ${r.path.padEnd(25)} -> Redirects to ${loc}`);
        } else {
          console.log(`❌ [${resp.status}] ${r.path.padEnd(25)} Expected redirect to ${r.expectedRedirect}, got ${loc || 'none'}`);
          allPass = false;
        }
      } else {
        const isMatch = resp.status === r.expectedStatus;
        if (isMatch) {
          console.log(`✅ [${resp.status}] ${r.path.padEnd(25)} OK (Body: ${resp.headers.get('content-length') || 'chunked'} bytes)`);
        } else {
          console.log(`❌ [${resp.status}] ${r.path.padEnd(25)} Expected ${r.expectedStatus}, got ${resp.status}`);
          allPass = false;
        }
      }
    }

    // 3. Sitemap validation
    console.log('\n--- Sitemap Verification ---');
    try {
      const sitemapResp = await fetch(`${targetBase}/sitemap.xml`);
      if (sitemapResp.ok) {
        const xml = await sitemapResp.text();
        const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
        console.log(`✅ sitemap.xml loaded successfully. Total URLs: ${urls.length}`);
        const thinUrls = urls.filter(u => u.includes('/papers/') || u.includes('/notes/'));
        if (thinUrls.length === 0) {
          console.log(`✅ PASS: No thin subroutes (/papers/*, /notes/*) found in sitemap.`);
        } else {
          console.log(`❌ FAIL: Thin subroutes still present in sitemap: ${thinUrls.join(', ')}`);
          allPass = false;
        }
      } else {
        console.log(`❌ Failed to fetch sitemap.xml: status ${sitemapResp.status}`);
        allPass = false;
      }
    } catch (err) {
      console.log(`❌ Error checking sitemap: ${err.message}`);
      allPass = false;
    }
  }

  console.log(`\n======================================================================`);
  if (allPass) {
    console.log(`VERDICT: ALL ROUTE CHECKS PASSED ✅`);
  } else {
    console.log(`VERDICT: SOME ROUTE CHECKS FAILED ❌`);
  }
  console.log(`======================================================================\n`);
  process.exit(allPass ? 0 : 1);
})();
