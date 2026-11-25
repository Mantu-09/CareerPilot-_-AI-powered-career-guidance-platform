import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

interface RobotsRule {
  allow: boolean;
  prefix: string;
}

function parseRobots(content: string): Map<string, RobotsRule[]> {
  const groups = new Map<string, RobotsRule[]>();
  let activeAgent: string | null = null;
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const match = line.match(/^(User-agent|Allow|Disallow):\s*(\S+)/i);
    if (!match) continue;
    const directive = match[1].toLowerCase();
    const value = match[2];
    if (directive === 'user-agent') {
      activeAgent = value.toLowerCase();
      if (!groups.has(activeAgent)) groups.set(activeAgent, []);
    } else if (activeAgent) {
      groups.get(activeAgent)!.push({
        allow: directive === 'allow',
        prefix: value,
      });
    }
  }
  return groups;
}

function isPathAllowed(rules: RobotsRule[], pathname: string): boolean {
  const matched = rules.filter((r) => pathname.startsWith(r.prefix));
  matched.sort((a, b) => b.prefix.length - a.prefix.length || Number(b.allow) - Number(a.allow));
  return matched[0]?.allow !== false;
}

const REQUIRED_ALLOW_GROUPS = [
  '*',
  'googlebot',
  'bingbot',
  'oai-searchbot',
  'chatgpt-user',
  'perplexitybot',
  'perplexity-user',
  'claude-searchbot',
  'claude-user',
  'applebot',
  'duckduckbot',
  'baiduspider',
  'yandexbot',
];

const BLOCKED_SCRAPER_GROUPS = new Set(['ahrefsbot', 'semrushbot', 'dotbot', 'mj12bot']);

describe('robots.txt named User-agent policy enforcement', () => {
  const publicRobotsPath = path.resolve(__dirname, '../../public/robots.txt');
  const buildRobotsPath = path.resolve(__dirname, '../../build/robots.txt');
  const files = [publicRobotsPath, ...(fs.existsSync(buildRobotsPath) ? [buildRobotsPath] : [])];

  it.each(files)('ensures every named search/AI group in %s repeats Disallow: /api/ and never blocks CSS/JS paths', (filePath) => {
    const content = fs.readFileSync(filePath, 'utf8');
    const groups = parseRobots(content);

    for (const agent of REQUIRED_ALLOW_GROUPS) {
      expect(groups.has(agent), `Missing explicit User-agent group for ${agent}`).toBe(true);
    }

    for (const [agent, rules] of groups.entries()) {
      if (BLOCKED_SCRAPER_GROUPS.has(agent)) continue;

      const hasExplicitApiDisallow = rules.some((r) => !r.allow && r.prefix === '/api/');
      expect(hasExplicitApiDisallow, `Group "${agent}" must repeat Disallow: /api/`).toBe(true);

      expect(isPathAllowed(rules, '/api/v1/colleges'), `Group "${agent}" must block /api/v1/colleges`).toBe(false);
      expect(isPathAllowed(rules, '/assets/index.css'), `Group "${agent}" must NOT block CSS assets`).toBe(true);
      expect(isPathAllowed(rules, '/assets/index.js'), `Group "${agent}" must NOT block JS assets`).toBe(true);
      expect(isPathAllowed(rules, '/sw.js'), `Group "${agent}" must NOT block /sw.js`).toBe(true);

      const blocksCssOrJs = rules.some(
        (r) => !r.allow && (/\.css|\.js|\/assets/i.test(r.prefix))
      );
      expect(blocksCssOrJs, `Group "${agent}" has explicit CSS/JS Disallow rule`).toBe(false);
    }
  });
});
