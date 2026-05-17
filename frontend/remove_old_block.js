const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'src/pages/accommodation/PropertyDetailPage.tsx');
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

console.log('Total lines:', lines.length);

// Find the duplicate old block: starts right after the new </> closing tag
// The new block ends with "                    </>" and then ternary continues
// The old block starts with old JSX fragments

// Find the start of the orphaned old block
let oldStart = -1;
let oldEnd = -1;

for (let i = 1550; i < 1700; i++) {
  const line = lines[i];
  if (line && line.includes('Single Sharing') && lines[i-1] && lines[i-1].trim() === '') {
    oldStart = i - 1; // include the blank line before
    console.log('Found old block start at line', i + 1, ':', line.trim());
    break;
  }
}

if (oldStart === -1) {
  // Try another marker
  for (let i = 1550; i < 1700; i++) {
    const line = lines[i];
    if (line && line.includes('space-y-4') && !line.includes('const')) {
      oldStart = i - 1;
      console.log('Found old block start (space-y-4) at line', i + 1);
      break;
    }
  }
}

// Find the end: the old block ends with </> then ) : (
for (let i = oldStart + 1; i < 1800; i++) {
  const line = lines[i];
  if (line && line.trim() === '</>' && lines[i + 1] && lines[i + 1].trim().startsWith(') : (')) {
    oldEnd = i;
    console.log('Found old block end at line', i + 1);
    break;
  }
}

console.log(`Removing lines ${oldStart + 1} to ${oldEnd + 1}`);

if (oldStart > 0 && oldEnd > oldStart) {
  const newLines = [...lines.slice(0, oldStart), ...lines.slice(oldEnd + 1)];
  fs.writeFileSync(file, newLines.join('\n'), 'utf8');
  console.log('Done. New line count:', newLines.length);
} else {
  console.log('Could not find block boundaries, skipping.');
  // Print context to debug
  for (let i = 1550; i < 1560; i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
}
