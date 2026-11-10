import fs from 'fs';
import path from 'path';

function extractInstitutes(filePath: string): string[] {
  const content = fs.readFileSync(filePath, 'utf8');
  const matches = [...content.matchAll(/<tr[^>]*>[\s\S]*?<td[^>]*>(.*?)<\/td>/gi)].map(m => m[1].trim());
  return Array.from(new Set(matches));
}

function main() {
  const file2026 = path.resolve('docs/college-finder/imports/josaa/raw/2026/josaa_2026_round_1.html');
  const file2025 = path.resolve('docs/college-finder/imports/josaa/raw/2025/josaa_2025_round_1.html');

  const insts2026 = extractInstitutes(file2026);
  const insts2025 = extractInstitutes(file2025);

  console.log(`2026 Total Institutes: ${insts2026.length}`);
  console.log(`2025 Total Institutes: ${insts2025.length}`);

  const nielit2026 = insts2026.filter(n => n.toLowerCase().includes('nielit') || n.toLowerCase().includes('electronics and information technology'));
  const nielit2025 = insts2025.filter(n => n.toLowerCase().includes('nielit') || n.toLowerCase().includes('electronics and information technology'));

  console.log('\n--- 2026 NIELIT Institutes ---');
  console.log(JSON.stringify(nielit2026, null, 2));

  console.log('\n--- 2025 NIELIT Institutes ---');
  console.log(JSON.stringify(nielit2025, null, 2));
}

main();
