const fs = require('fs');
let c = fs.readFileSync('backend/ai-service/src/controllers/ai.controller.ts', 'utf8');

// The wrong block — headersSent is always true after SSE starts, so error event was always skipped
const oldBlock =
  '    if (!res.headersSent) {\r\n' +
  '      res.write(`data: ${JSON.stringify({ type: \'error\', message: userMessage })}\\n\\n`);\r\n' +
  '    }\r\n' +
  '    res.end();';

const newBlock =
  '    // FIXED: headersSent is always true after sources are written via SSE.\r\n' +
  '    // Use writableEnded instead — if stream is still open, write the error event.\r\n' +
  '    if (!res.writableEnded) {\r\n' +
  '      res.write(`data: ${JSON.stringify({ type: \'error\', message: userMessage })}\\n\\n`);\r\n' +
  '      res.end();\r\n' +
  '    } else if (!res.headersSent) {\r\n' +
  '      res.status(500).json({ success: false, message: userMessage });\r\n' +
  '    }';

if (c.includes(oldBlock)) {
  c = c.replace(oldBlock, newBlock);
  fs.writeFileSync('backend/ai-service/src/controllers/ai.controller.ts', c);
  console.log('SUCCESS');
  // Verify
  c.split('\n').slice(479, 492).forEach((l, i) => console.log(i + 480 + ': ' + l.replace(/\r/, '')));
} else {
  console.log('PATTERN NOT FOUND');
  // Debug: show what's there
  c.split('\n').slice(479, 488).forEach((l, i) => console.log(i + 480 + ': ' + JSON.stringify(l)));
}
