const fs = require('fs');
const content = fs.readFileSync('frontend/src/features/college-finder/pages/CollegeDetailPage.tsx', 'utf8');
const idx = content.indexOf("{/* PROGRAMS TAB */}");
console.log(content.slice(idx, idx + 2000));
