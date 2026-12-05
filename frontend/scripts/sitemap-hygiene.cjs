const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const origin = 'https://careerpilot.software';
const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';

function writeUrlset(file, entries) {
  const urls = entries.map(({ pathname, lastmod }) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) throw new Error('Missing content date for ' + pathname);
    return '  <url><loc>' + origin + pathname + '</loc><lastmod>' + lastmod + '</lastmod></url>';
  });
  fs.writeFileSync(file, ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="' + namespace + '">', ...urls, '</urlset>', ''].join('\n'));
}

function verifySitemaps(dir) {
  const robots = fs.readFileSync(path.join(dir, 'robots.txt'), 'utf8');
  const groups = new Map();
  let group;
  for (const line of robots.split(/\r?\n/)) {
    const match = line.trim().match(/^(User-agent|Allow|Disallow):\s*(\S+)/i);
    if (!match) continue;
    if (match[1].toLowerCase() === 'user-agent') {
      group = match[2].toLowerCase();
      if (!groups.has(group)) groups.set(group, []);
    } else {
      groups.get(group).push({ allow: match[1].toLowerCase() === 'allow', prefix: match[2] });
    }
  }
  const redirects = require('../vercel.json').redirects.filter(r => !r.has).map(r => r.source);
  const checked = new Set();
  const maps = new Set();
  const rootMaps = fs.readdirSync(dir).filter(name => /^sitemap.*\.xml$/.test(name));
  const childrenDir = path.join(dir, 'sitemaps');
  const children = fs.existsSync(childrenDir) ? fs.readdirSync(childrenDir).filter(name => name.endsWith('.xml')).map(name => 'sitemaps/' + name) : [];
  function inspect(file) {
    if (maps.has(file)) return;
    maps.add(file);
    const xml = new JSDOM(fs.readFileSync(path.join(dir, file), 'utf8'), { contentType: 'text/xml' });
    try {
      const root = xml.window.document.documentElement;
      if (root.namespaceURI !== namespace || !['urlset', 'sitemapindex'].includes(root.localName)) throw new Error('Invalid sitemap ' + file);
      for (const entry of root.children) {
        const loc = entry.querySelector('loc')?.textContent;
        const url = new URL(loc);
        if (url.origin !== origin || url.search || url.hash || url.href !== loc || (url.pathname !== '/' && url.pathname.endsWith('/'))) throw new Error('Noncanonical sitemap URL ' + loc);
        if (root.localName === 'sitemapindex') {
          inspect(url.pathname.slice(1));
          continue;
        }
        if (checked.has(loc)) continue;
        checked.add(loc);
        const htmlFile = url.pathname === '/colleges'
          ? path.join(dir, '_prerendered', 'colleges.html')
          : path.join(dir, url.pathname, 'index.html');
        if (redirects.includes(url.pathname) || !fs.existsSync(htmlFile)) throw new Error('Missing direct HTML for ' + loc);
        for (const agent of [
          '*', 'googlebot', 'bingbot', 'oai-searchbot', 'chatgpt-user',
          'perplexitybot', 'perplexity-user', 'claude-searchbot', 'claude-user',
          'applebot', 'duckduckbot'
        ]) {
          const rules = (groups.get(agent) || groups.get('*') || []).filter(r => url.pathname.startsWith(r.prefix));
          rules.sort((a, b) => b.prefix.length - a.prefix.length || Number(b.allow) - Number(a.allow));
          if (rules[0]?.allow === false) throw new Error(agent + ' is blocked from ' + loc);
        }
        const html = new JSDOM(fs.readFileSync(htmlFile, 'utf8'));
        try {
          const doc = html.window.document;
          const canonical = doc.querySelectorAll('link[rel~="canonical"]');
          if (canonical.length !== 1 || canonical[0].getAttribute('href') !== loc) throw new Error('Canonical mismatch for ' + loc);
          if ([...doc.querySelectorAll('meta[name="robots" i],meta[name="googlebot" i]')].some(m => /\b(noindex|none)\b/i.test(m.content))) throw new Error('Noindex in sitemap at ' + loc);
          if (file === 'sitemap.xml') {
            const rootEl = doc.querySelector('#root');
            if (!rootEl) throw new Error('Missing #root element for sitemap URL ' + loc);
            const clone = rootEl.cloneNode(true);
            clone.querySelectorAll('script, style, noscript, svg').forEach(el => el.remove());
            const rootWords = (clone.textContent || '').trim().split(/\s+/).filter(Boolean).length;
            if (rootWords < 150) throw new Error('Thin page in sitemap (<150 #root words): ' + loc + ' (' + rootWords + ' words)');
          }
        } finally { html.window.close(); }
      }
    } finally { xml.window.close(); }
  }
  for (const file of [...rootMaps, ...children]) inspect(file);
  for (const m of robots.matchAll(/^Sitemap:\s*(\S+)/gmi)) inspect(new URL(m[1]).pathname.slice(1));
  if (!maps.has('sitemap.xml') || !checked.size) throw new Error('Empty main sitemap');
  console.log('Sitemap verification:', maps.size, 'XML files,', checked.size, 'canonical indexable pages');
}
module.exports = { writeUrlset, verifySitemaps };
if (require.main === module) verifySitemaps(path.resolve(__dirname, '../build'));

