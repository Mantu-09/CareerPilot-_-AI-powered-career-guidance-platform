import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import axios from 'axios';

async function main() {
  const url = 'https://cdnbbsr.s3waas.gov.in/s3e0f7a4d0ef9b84b83b693bbf3feb8e6e/uploads/2026/08/20260824777992744.pdf';
  const targetDir = path.resolve(process.cwd(), 'docs/college-finder/imports/mcc/raw/2026');
  const targetFile = path.join(targetDir, 'round_1.pdf');

  console.log(`Ensuring directory exists: ${targetDir}`);
  fs.mkdirSync(targetDir, { recursive: true });

  console.log(`Downloading MCC 2026 Round 1 pilot file from:\n  ${url}`);
  const startTime = Date.now();

  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    responseType: 'arraybuffer',
    timeout: 60000,
  });

  const buffer = Buffer.from(res.data);
  const hash = crypto.createHash('sha256').update(buffer).digest('hex');
  const sizeMb = (buffer.length / (1024 * 1024)).toFixed(2);

  fs.writeFileSync(targetFile, buffer);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log(`✅ Download complete in ${elapsed}s:`);
  console.log(`   Path    : ${targetFile}`);
  console.log(`   Size    : ${buffer.length} bytes (${sizeMb} MB)`);
  console.log(`   SHA-256 : ${hash}`);
}

main().catch(console.error);
