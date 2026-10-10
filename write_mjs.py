import os

content = """import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const articlesDir = path.join(__dirname, '../frontend/src/content/guides/articles');
const files = fs.readdirSync(articlesDir).filter(f => f.endsWith('.ts'));

const bannedPhrases = [
  "in today's fast-paced world",
  "unlock your potential",
  "game-changer",
  "delve",
  "navigate the landscape",
  "it is important to note",
  "in conclusion"
];

let hasErrors = false;
const report = [];

const allTitles = new Set();
const allDescs = new Set();

for (const file of files) {
  const content = fs.readFileSync(path.join(articlesDir, file), 'utf8');
  
  const titleMatch = content.match(/title:\s*"([^"]+)"/);
  const descMatch = content.match(/description:\s*"([^"]+)"/);
  const statusMatch = content.match(/status:\s*'([^']+)'/);
  
  let bodyContent = '';
  const contentIdx = content.indexOf('content: "');
  if (contentIdx > -1) {
    const start = contentIdx + 10;
    const end = content.lastIndexOf('"\\n};');
    if (end > start) {
      bodyContent = content.substring(start, end).replace(/\\\\n/g, '\\n').replace(/\\\\"/g, '"');
    }
  }

  const title = titleMatch ? titleMatch[1] : '';
  const desc = descMatch ? descMatch[1] : '';
  const status = statusMatch ? statusMatch[1] : 'draft';
  
  const words = bodyContent.split(/\s+/).filter(w => w.length > 0).length;
  const verifyCount = (bodyContent.match(/\[VERIFY[^\]]*\]/g) || []).length;
  const h2Count = (bodyContent.match(/^##\s/gm) || []).length;
  const hasTableOrChecklist = bodyContent.includes('|') || bodyContent.includes('- [ ]') || bodyContent.includes('Checklist');
  const readingTime = Math.ceil(words / 200);

  const errors = [];

  if (status === 'published') {
    if (words < 900 || words > 1800) errors.push(`Word count ${words} outside 900-1800 range`);
    if (title.length > 60 || title.length === 0) errors.push(`Title length ${title.length} outside 1-60 range`);
    if (desc.length < 140 || desc.length > 160) errors.push(`Description length ${desc.length} outside 140-160 range`);
    if (h2Count === 0) errors.push('No H2 headings found');
    if (!hasTableOrChecklist) errors.push('No table or checklist found');
    if (verifyCount > 0) errors.push(`Contains ${verifyCount} [VERIFY] markers`);
    
    if (allTitles.has(title)) errors.push('Duplicate title');
    if (allDescs.has(desc)) errors.push('Duplicate description');
    
    for (const phrase of bannedPhrases) {
      if (bodyContent.toLowerCase().includes(phrase.toLowerCase())) {
        errors.push(`Contains banned phrase: "${phrase}"`);
      }
    }
  }

  allTitles.add(title);
  allDescs.add(desc);

  if (errors.length > 0) hasErrors = true;

  report.push({
    File: file,
    Status: status,
    Words: words,
    H2s: h2Count,
    '[VERIFY]': verifyCount,
    Errors: errors.length > 0 ? errors.join('; ') : 'None'
  });
}

console.table(report);

if (hasErrors) {
  console.error('\\nContent Quality Check FAILED. Fix the errors in published articles before building.');
  process.exit(1);
} else {
  console.log('\\nContent Quality Check PASSED.');
  process.exit(0);
}
"""
with open('scripts/check-content.mjs', 'w', encoding='utf-8') as f:
    f.write(content)
