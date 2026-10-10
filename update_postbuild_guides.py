import os
import re

postbuild_path = 'frontend/postbuild.js'
with open(postbuild_path, 'r', encoding='utf-8') as f:
    content = f.read()

# I want to inject logic into postbuild.js to read articles and push to PUBLIC_ROUTES
logic = '''
  // --- DYNAMIC GUIDES INJECTION (Phase 2B) ---
  const articlesDir = path.join(__dirname, 'src', 'content', 'guides', 'articles');
  if (fs.existsSync(articlesDir)) {
    const files = fs.readdirSync(articlesDir).filter(f => f.endsWith('.ts'));
    const categories = new Set();
    let publishedCount = 0;
    const forcePublish = process.env.VITE_DEV_PUBLISH_ALL === 'true';
    
    const guideRoutes = [];
    for (const file of files) {
      const fileContent = fs.readFileSync(path.join(articlesDir, file), 'utf8');
      
      const titleMatch = fileContent.match(/title:\\s*"([^"]+)"/);
      const slugMatch = fileContent.match(/slug:\\s*"([^"]+)"/);
      const descMatch = fileContent.match(/description:\\s*"([^"]+)"/);
      const catMatch = fileContent.match(/category:\\s*"([^"]+)"/);
      const statusMatch = fileContent.match(/status:\\s*'([^']+)'/);
      
      if (titleMatch && slugMatch && descMatch && statusMatch) {
        const status = statusMatch[1];
        if (status === 'published' || forcePublish) {
          publishedCount++;
          const cat = catMatch ? catMatch[1] : '';
          categories.add(cat);
          guideRoutes.push({
            path: '/guides/' + slugMatch[1],
            title: titleMatch[1] + ' | CareerPilot Guides',
            description: descMatch[1],
            h1: titleMatch[1],
            bodyContent: '<p>' + descMatch[1] + '</p>' // Just description for raw HTML visible text
          });
        }
      }
    }
    
    // Add Index and Categories if we have enough published
    const MIN_PUBLISHED = 8;
    if (publishedCount >= MIN_PUBLISHED || forcePublish) {
      PUBLIC_ROUTES.push({
        path: '/guides',
        title: 'Career Guides & Resources | CareerPilot',
        description: 'Read expert guides on choosing a stream, entrance exams, college selection, and career planning.',
        h1: 'Career Guides & Resources',
        bodyContent: '<p>Expert advice on navigating the Indian education system, exams, and early career choices.</p>'
      });
      
      for (const cat of categories) {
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
'''

if 'DYNAMIC GUIDES INJECTION' not in content:
    # Insert right after PUBLIC_ROUTES array definition
    idx = content.find('];\n')
    if idx != -1:
        idx += 3
        content = content[:idx] + logic + content[idx:]
        with open(postbuild_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print("Updated postbuild.js")
