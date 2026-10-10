import os
path = 'frontend/postbuild.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# We want to inject the guides into PUBLIC_ROUTES.
# PUBLIC_ROUTES is defined as `const PUBLIC_ROUTES = [ ... ];`
# So we can just append to it right after it's defined.

logic1 = """
// --- DYNAMIC GUIDES INJECTION (Phase 2B) ---
const guidesArticlesDir = path.join(__dirname, 'src', 'content', 'guides', 'articles');
let guideRoutes = [];
let guideCategories = new Set();
let guidePublishedCount = 0;
let forcePublishGuides = process.env.VITE_DEV_PUBLISH_ALL === 'true';

if (fs.existsSync(guidesArticlesDir)) {
  const files = fs.readdirSync(guidesArticlesDir).filter(f => f.endsWith('.ts'));
  
  for (const file of files) {
    const fileContent = fs.readFileSync(path.join(guidesArticlesDir, file), 'utf8');
    
    const titleMatch = fileContent.match(/title:\\s*"([^"]+)"/);
    const slugMatch = fileContent.match(/slug:\\s*"([^"]+)"/);
    const descMatch = fileContent.match(/description:\\s*"([^"]+)"/);
    const catMatch = fileContent.match(/category:\\s*"([^"]+)"/);
    const statusMatch = fileContent.match(/status:\\s*'([^']+)'/);
    
    if (titleMatch && slugMatch && descMatch && statusMatch) {
      const status = statusMatch[1];
      if (status === 'published' || forcePublishGuides) {
        guidePublishedCount++;
        const cat = catMatch ? catMatch[1] : '';
        guideCategories.add(cat);
        guideRoutes.push({
          path: '/guides/' + slugMatch[1],
          title: titleMatch[1] + ' | CareerPilot Guides',
          description: descMatch[1],
          h1: titleMatch[1],
          bodyContent: '<p>' + descMatch[1] + '</p>'
        });
      }
    }
  }
  
  if (guidePublishedCount >= 8 || forcePublishGuides) {
    PUBLIC_ROUTES.push({
      path: '/guides',
      title: 'Career Guides & Resources | CareerPilot',
      description: 'Read expert guides on choosing a stream, entrance exams, college selection, and career planning.',
      h1: 'Career Guides & Resources',
      bodyContent: '<p>Expert advice on navigating the Indian education system, exams, and early career choices.</p>'
    });
    
    for (const cat of guideCategories) {
      PUBLIC_ROUTES.push({
        path: '/guides/category/' + encodeURIComponent(cat.toLowerCase()),
        title: cat + ' Guides | CareerPilot',
        description: 'Read all our guides on ' + cat + '.',
        h1: cat,
        bodyContent: '<p>Category guides for ' + cat + '.</p>'
      });
    }
    
    PUBLIC_ROUTES.push(...guideRoutes);
  }
}
// -------------------------------------------
"""

idx1 = content.find('const PUBLIC_ROUTES = [')
# Find the end of this array
idx1 = content.find('];', idx1)
if idx1 != -1:
    content = content[:idx1+2] + '\n' + logic1 + content[idx1+2:]

# Now sitemap injection at the end
logic2 = """
// --- DYNAMIC SITEMAP INJECTION (Phase 2B) ---
const sitemapPath = path.join(buildDir, 'sitemap.xml');
if (fs.existsSync(sitemapPath) && (guidePublishedCount >= 8 || forcePublishGuides)) {
  let sitemap = fs.readFileSync(sitemapPath, 'utf8');
  let newUrls = '';
  
  newUrls += `
  <url>
    <loc>https://careerpilot.software/guides</loc>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`;
  for (const cat of guideCategories) {
    newUrls += `
  <url>
    <loc>https://careerpilot.software/guides/category/${encodeURIComponent(cat.toLowerCase())}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
  }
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
  console.log(`  \\u2713 Injected ${1 + guideCategories.size + guideRoutes.length} guide URLs into sitemap.xml`);
}
// -------------------------------------------
"""

idx2 = content.find('console.log(\'\\n\\u2713 SEO prerendering complete!')
if idx2 != -1:
    content = content[:idx2] + logic2 + '\n' + content[idx2:]

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("postbuild.js fully rewritten.")
