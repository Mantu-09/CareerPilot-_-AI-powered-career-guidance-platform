import fs from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = path.resolve(__dirname, '../../..');
const PUBLIC_DIR = path.join(REPO_ROOT, 'frontend', 'public');
const SUBMIT_SCRIPT_PATH = path.join(REPO_ROOT, 'scripts', 'submit-indexnow.mjs');

describe('IndexNow key consistency', () => {
  it('ensures scripts/submit-indexnow.mjs key matches public filename without .txt and exact file content', () => {
    const matchingFiles = fs
      .readdirSync(PUBLIC_DIR)
      .filter((entry) => /^e7b9.*\.txt$/i.test(entry));

    expect(matchingFiles).toHaveLength(1);

    const filename = matchingFiles[0];
    const filenameWithoutTxt = filename.replace(/\.txt$/i, '');
    const fileContent = fs.readFileSync(path.join(PUBLIC_DIR, filename), 'utf8');

    expect(fileContent).toBe(filenameWithoutTxt);
    expect(filenameWithoutTxt).toMatch(/^[a-f0-9]{32}$/);

    const scriptSource = fs.readFileSync(SUBMIT_SCRIPT_PATH, 'utf8');
    const hostMatch = scriptSource.match(/const\s+INDEXNOW_HOST\s*=\s*'([^']+)'/);
    const originMatch = scriptSource.match(/const\s+PRODUCTION_ORIGIN\s*=\s*`([^`]+)`/);
    const keyFilenameMatch = scriptSource.match(/const\s+KEY_FILENAME\s*=\s*'([^']+)'/);
    const keyLocationExprMatch = scriptSource.match(/const\s+keyLocation\s*=\s*`([^`]+)`/);

    expect(hostMatch?.[1]).toBe('careerpilot.software');
    expect(originMatch?.[1]).toBe('${INDEXNOW_HOST}'.replace('${INDEXNOW_HOST}', 'https://${INDEXNOW_HOST}'));
    expect(keyFilenameMatch?.[1]).toBe(filename);
    expect(keyLocationExprMatch?.[1]).toBe('${PRODUCTION_ORIGIN}/${KEY_FILENAME}');

    const resolvedOrigin = `https://${hostMatch![1]}`;
    const resolvedKey = path.basename(keyFilenameMatch![1], '.txt');
    const resolvedKeyLocation = `${resolvedOrigin}/${keyFilenameMatch![1]}`;

    expect(resolvedKey).toBe(filenameWithoutTxt);
    expect(resolvedKey).toBe(fileContent);
    expect(resolvedKeyLocation).toBe(`https://careerpilot.software/${filename}`);
  });
});
