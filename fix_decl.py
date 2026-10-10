import os
path = 'frontend/postbuild.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("var guideRoutes = [];", "")
content = content.replace("var categories = new Set();", "")
content = content.replace("var publishedCount = 0;", "")
content = content.replace("var forcePublish = process.env.VITE_DEV_PUBLISH_ALL === 'true';", "")

content = content.replace("if (fs.existsSync(articlesDir)) {", """
  let guideRoutes = [];
  let categories = new Set();
  let publishedCount = 0;
  let forcePublish = process.env.VITE_DEV_PUBLISH_ALL === 'true';
  if (fs.existsSync(articlesDir)) {""")

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Moved declarations outside block.")
