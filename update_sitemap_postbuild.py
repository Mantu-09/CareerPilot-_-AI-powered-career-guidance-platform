import os

postbuild_path = 'frontend/postbuild.js'
with open(postbuild_path, 'r', encoding='utf-8') as f:
    content = f.read()

logic = '''
  // --- DYNAMIC SITEMAP INJECTION (Phase 2B) ---
  const sitemapPath = path.join(buildDir, 'sitemap.xml');
  if (fs.existsSync(sitemapPath) && guideRoutes && (publishedCount >= MIN_PUBLISHED || forcePublish)) {
    let sitemap = fs.readFileSync(sitemapPath, 'utf8');
    let newUrls = '';
    
    // Add hub and categories
    newUrls += 
  <url>
    <loc>https://careerpilot.software/guides</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>;
    for (const cat of categories) {
      newUrls += 
  <url>
    <loc>https://careerpilot.software/guides/category/</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>;
    }
    
    // Add articles
    for (const route of guideRoutes) {
      newUrls += 
  <url>
    <loc>https://careerpilot.software</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>;
    }
    
    sitemap = sitemap.replace('</urlset>', newUrls + '\n</urlset>');
    fs.writeFileSync(sitemapPath, sitemap);
    console.log(  ? Injected  guide URLs into sitemap.xml);
  }
  // -------------------------------------------
'''

if 'DYNAMIC SITEMAP INJECTION' not in content:
    idx = content.find('// Update the root index.html canonical')
    if idx != -1:
        content = content[:idx] + logic + content[idx:]
        with open(postbuild_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Updated sitemap injection in postbuild.js")
