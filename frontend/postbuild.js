/**
 * Post-build script for CRA performance optimization.
 * CRA automatically injects CSS as render-blocking <link rel="stylesheet">.
 * This script converts it to non-blocking loading with a preload pattern.
 * It also removes any GA4 <script defer> tags that CRA may inject.
 */
const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, 'build', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

console.log('🔧 Post-build: Optimizing index.html for mobile performance...');

// 1. Convert blocking CSS to async loading pattern
// CRA injects: <link href="/static/css/main.xxx.css" rel="stylesheet">
// Convert to: <link href="..." rel="stylesheet" media="print" onload="this.media='all'">
const cssLinkRegex = /<link href="(\/static\/css\/[^"]+)" rel="stylesheet">/g;
let cssMatches = html.match(cssLinkRegex);
if (cssMatches) {
  cssMatches.forEach(match => {
    const hrefMatch = match.match(/href="([^"]+)"/);
    if (hrefMatch) {
      const href = hrefMatch[1];
      const asyncCss = `<link rel="preload" href="${href}" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
      html = html.replace(match, asyncCss);
      console.log(`  ✅ Made CSS non-blocking: ${href}`);
    }
  });
}

// 2. Remove any GA4 script tags that CRA might inject in <head>
// We handle GA4 ourselves via the deferred script in body
const ga4ScriptRegex = /<script defer="defer" src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=[^"]+"><\/script>/g;
let ga4Matches = html.match(ga4ScriptRegex);
if (ga4Matches) {
  ga4Matches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed GA4 defer script from head (handled in body)');
  });
}

// 3. Remove Google Fonts preload/stylesheet links if they sneak back in
const fontLinkRegex = /<link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*>/g;
let fontMatches = html.match(fontLinkRegex);
if (fontMatches) {
  fontMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed Google Fonts link from head');
  });
}

// 4. Remove <noscript> Google Fonts fallback
const noscriptFontRegex = /<noscript><link[^>]*href="https:\/\/fonts\.googleapis\.com[^>]*><\/noscript>/g;
let noscriptMatches = html.match(noscriptFontRegex);
if (noscriptMatches) {
  noscriptMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed noscript Google Fonts fallback');
  });
}

// 5. Remove dns-prefetch for fonts.googleapis (not needed anymore)
const dnsPrefetchRegex = /<link rel="dns-prefetch" href="https:\/\/fonts\.google[^>]*>/g;
let dnsMatches = html.match(dnsPrefetchRegex);
if (dnsMatches) {
  dnsMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed dns-prefetch for Google Fonts');
  });
}

// 6. Remove preconnect for fonts.googleapis (not needed anymore)
const preconnectFontRegex = /<link rel="preconnect" href="https:\/\/fonts\.google[^>]*>/g;
let preconnectMatches = html.match(preconnectFontRegex);
if (preconnectMatches) {
  preconnectMatches.forEach(match => {
    html = html.replace(match, '');
    console.log('  ✅ Removed preconnect for Google Fonts');
  });
}

fs.writeFileSync(indexPath, html);
console.log('✅ Post-build optimization complete!');
