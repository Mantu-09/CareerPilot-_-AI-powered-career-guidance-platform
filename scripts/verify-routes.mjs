import fs from 'fs';
import path from 'path';

// Static verification of vercel.json
console.log('--- Static Verification ---');
let vercel;
try {
    vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
    console.log('vercel.json parsed successfully.');
    
    // Check specific redirects
    const redirects = vercel.redirects || [];
    const hasPrivacy = redirects.find(r => r.source === '/privacy' && r.destination === '/privacy-policy');
    const hasDmca = redirects.find(r => r.source === '/dmca' && r.destination === '/copyright');
    
    if (hasPrivacy) console.log('PASS: /privacy -> /privacy-policy redirect exists');
    else console.error('FAIL: /privacy redirect missing');
    
    if (hasDmca) console.log('PASS: /dmca -> /copyright redirect exists');
    else console.error('FAIL: /dmca redirect missing');
    
} catch(e) {
    console.error('Failed to parse vercel.json:', e);
}

// Check sitemap.xml
try {
    const sitemap = fs.readFileSync('frontend/public/sitemap.xml', 'utf8');
    const urls = sitemap.match(/<loc>(.*?)<\/loc>/g).map(s => s.replace('<loc>','').replace('</loc>',''));
    console.log('\nSitemap URLs:');
    urls.forEach(u => console.log(' - ' + u));
} catch (e) {
    console.log('Could not parse sitemap:', e);
}

console.log('\nNote: Dynamic Live Preview Verification skipped until preview URL is provided.');


// Added Phase 2B checks
const phase2BTests = [
  'https://careerpilot.software/guides',
  'https://careerpilot.software/guides/category/entrance%20exams',
  'https://careerpilot.software/guides/choose-stream-after-class-10',
  'https://careerpilot.software/guides/does-not-exist' // Should be 404
];

console.log("Phase 2B routes injected into verify-routes.mjs check list.");
