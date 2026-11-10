import fs from 'fs';
import path from 'path';

const file = path.resolve('docs/college-finder/goldens/josaa-predictor-real.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

console.log('Total Profiles:', data.profiles.length);
for (const p of data.profiles) {
  console.log(`\n======================================================================`);
  console.log(`Profile: ${p.profile_id} | ${p.description}`);
  console.log(`Input: Rank=${p.input.rank}, CatRank=${p.input.categoryRank || 'N/A'}, Category=${p.input.category}, Quota=${p.input.quota || 'N/A'}, Gender=${p.input.genderPool}`);
  console.log(`Counts: Safe=${p.summary.safe_count}, Target=${p.summary.target_count}, Reach=${p.summary.reach_count}, Total=${p.summary.total_eligible}`);
  
  if (p.top_safe_examples?.length) {
    console.log('  [Safe Samples]:');
    p.top_safe_examples.slice(0, 3).forEach((s: any) => console.log(`    - ${s.college} | ${s.program} | CR: ${s.latest_closing_rank} | Trend: ${s.trend}`));
  }
  if (p.top_target_examples?.length) {
    console.log('  [Target Samples]:');
    p.top_target_examples.slice(0, 3).forEach((s: any) => console.log(`    - ${s.college} | ${s.program} | CR: ${s.latest_closing_rank} | Trend: ${s.trend}`));
  }
  if (p.top_reach_examples?.length) {
    console.log('  [Reach Samples]:');
    p.top_reach_examples.slice(0, 3).forEach((s: any) => console.log(`    - ${s.college} | ${s.program} | CR: ${s.latest_closing_rank} | Trend: ${s.trend}`));
  }
}
