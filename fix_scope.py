import os
path = 'frontend/postbuild.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace block-scoped variables with var
content = content.replace('const guideRoutes = [];', 'var guideRoutes = [];')
content = content.replace('const categories = new Set();', 'var categories = new Set();')
content = content.replace('let publishedCount = 0;', 'var publishedCount = 0;')
content = content.replace("const forcePublish = process.env.VITE_DEV_PUBLISH_ALL === 'true';", "var forcePublish = process.env.VITE_DEV_PUBLISH_ALL === 'true';")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Fixed scoping of variables.")
