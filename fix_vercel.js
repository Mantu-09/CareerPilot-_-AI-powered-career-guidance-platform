const fs = require('fs');
let v = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
if (v.redirects) {
  // Check if /privacy exists
  if (!v.redirects.find(r => r.source === '/privacy')) {
    v.redirects.push({ "source": "/privacy", "destination": "/privacy-policy", "statusCode": 301 });
  }
}
fs.writeFileSync('vercel.json', JSON.stringify(v, null, 2));
