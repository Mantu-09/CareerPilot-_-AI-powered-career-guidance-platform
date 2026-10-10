import os

app_path = 'frontend/src/App.tsx'
with open(app_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
if 'GuidesIndexPage' not in content:
    imports = '''const GuidesIndexPage = lazy(() => import('./pages/guides/GuidesIndexPage'));
const GuideCategoryPage = lazy(() => import('./pages/guides/GuideCategoryPage'));
const GuideArticlePage = lazy(() => import('./pages/guides/GuideArticlePage'));
'''
    # Insert right before const AboutPage
    idx = content.find('const AboutPage')
    content = content[:idx] + imports + content[idx:]

# Add routes
if '<Route path="/guides"' not in content:
    routes = '''          <Route path="/guides" element={<GuidesIndexPage />} />
          <Route path="/guides/category/:categorySlug" element={<GuideCategoryPage />} />
          <Route path="/guides/:slug" element={<GuideArticlePage />} />
'''
    # Insert before about route
    idx = content.find('<Route path="/about"')
    content = content[:idx] + routes + content[idx:]

with open(app_path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Updated App.tsx")
