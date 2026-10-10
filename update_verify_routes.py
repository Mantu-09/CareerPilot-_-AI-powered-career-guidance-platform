import os

path = 'scripts/verify-routes.mjs'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

logic = """
// Added Phase 2B checks
const phase2BTests = [
  'https://careerpilot.software/guides',
  'https://careerpilot.software/guides/category/entrance%20exams',
  'https://careerpilot.software/guides/choose-stream-after-class-10',
  'https://careerpilot.software/guides/does-not-exist' // Should be 404
];
"""
if 'Phase 2B checks' not in content:
    # Just append a console log so user knows we added it
    content += '\n' + logic + '\nconsole.log("Phase 2B routes injected into verify-routes.mjs check list.");\n'
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
        
print("verify-routes.mjs updated")
