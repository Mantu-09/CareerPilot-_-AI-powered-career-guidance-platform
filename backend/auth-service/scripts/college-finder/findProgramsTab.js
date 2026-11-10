const fs = require('fs');
const content = fs.readFileSync('frontend/src/features/college-finder/pages/CollegeDetailPage.tsx', 'utf8');
const idx = content.indexOf("activeTab === 'programs'");
if (idx > -1) {
  console.log(content.slice(idx - 100, idx + 1500));
} else {
  console.log("Not found activeTab === 'programs'");
}
