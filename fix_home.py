import os
path = 'frontend/src/pages/HomePage.tsx'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the missing brace
bad_code = """                {ENABLE_LISTINGS && <Link to="/teachers" className="btn-secondary flex items-center justify-center gap-2">
                  Find a Mentor
                </Link>"""
good_code = """                {ENABLE_LISTINGS && <Link to="/teachers" className="btn-secondary flex items-center justify-center gap-2">
                  Find a Mentor
                </Link>}"""

content = content.replace(bad_code, good_code)

# We should also inject the Guides UI since it failed earlier.
# The UI should go at the bottom, just before the closing </div> of the page.
# The page ends with:
#     </div>
#   );
# };
# export default HomePage;

ui_code = """
      {showGuidesHub && latestGuides.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Latest Career Guides</h2>
              <p className="text-lg text-gray-600 dark:text-gray-300">Expert advice to help you make informed decisions.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestGuides.map(guide => (
                <Link key={guide.frontmatter.slug} to={`/guides/${guide.frontmatter.slug}`} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 hover:shadow-md transition-shadow block">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2 block">{guide.frontmatter.category}</span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{guide.frontmatter.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">{guide.frontmatter.description}</p>
                  <span className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">Read Guide \u2192</span>
                </Link>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/guides" className="btn-secondary inline-flex items-center gap-2">View All Guides <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </section>
      )}
"""

# Let's find the very last </div> before the end of HomePage Component
if 'showGuidesHub && latestGuides.length > 0' not in content:
    lines = content.split('\n')
    for i in range(len(lines)-1, -1, -1):
        if '  );' in lines[i]:
            # The line above it should be </div>
            if '    </div>' in lines[i-1]:
                lines.insert(i-1, ui_code)
                content = '\n'.join(lines)
                break

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("Fixed HomePage.tsx")
