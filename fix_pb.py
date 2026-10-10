import os
path = 'frontend/postbuild.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Find the block and replace it
start_marker = '// --- DYNAMIC SITEMAP INJECTION (Phase 2B) ---'
end_marker = '// -------------------------------------------'
start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx) + len(end_marker)

correct_block = """// --- DYNAMIC SITEMAP INJECTION (Phase 2B) ---
  const sitemapPath = path.join(buildDir, 'sitemap.xml');
  if (fs.existsSync(sitemapPath) && guideRoutes && (publishedCount >= MIN_PUBLISHED || forcePublish)) {
    let sitemap = fs.readFileSync(sitemapPath, 'utf8');
    let newUrls = '';
    
    // Add hub and categories
    newUrls += `
  <url>
    <loc>https://careerpilot.software/guides</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
    for (const cat of categories) {
      newUrls += `
  <url>
    <loc>https://careerpilot.software/guides/category/${encodeURIComponent(cat.toLowerCase())}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
    }
    
    // Add articles
    for (const route of guideRoutes) {
      newUrls += `
  <url>
    <loc>https://careerpilot.software${route.path}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
    }
    
    sitemap = sitemap.replace('</urlset>', newUrls + '\\n</urlset>');
    fs.writeFileSync(sitemapPath, sitemap);
    console.log(`  ? Injected ${1 + categories.size + guideRoutes.length} guide URLs into sitemap.xml`);
  }
  // -------------------------------------------"""

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + correct_block + content[end_idx:]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Fixed sitemap injection block.")
else:
    print("Could not find block.")
