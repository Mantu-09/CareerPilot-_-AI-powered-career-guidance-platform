import os

def update_homepage():
    path = 'frontend/src/pages/HomePage.tsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'import { getPublishedGuides }' not in content:
        imports = "import { getPublishedGuides } from '../content/guides';\n"
        content = content.replace("import React", imports + "import React")
        
        # Add inside component
        logic = '''
  const publishedGuides = getPublishedGuides();
  const showGuidesHub = publishedGuides.length >= 8 || import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';
  const latestGuides = publishedGuides.slice(0, 3);
'''
        content = content.replace("const HomePage: React.FC = () => {", "const HomePage: React.FC = () => {" + logic)
        
        # Add UI section at the bottom, before closing main div
        ui = '''
      {showGuidesHub && latestGuides.length > 0 && (
        <section className="py-20 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Latest Career Guides</h2>
              <p className="text-lg text-gray-600 dark:text-gray-300">Expert advice to help you make informed decisions.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestGuides.map(guide => (
                <Link key={guide.frontmatter.slug} to={/guides/} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 hover:shadow-md transition-shadow block">
                  <span className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2 block">{guide.frontmatter.category}</span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{guide.frontmatter.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">{guide.frontmatter.description}</p>
                  <span className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">Read Guide →</span>
                </Link>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link to="/guides" className="btn-secondary inline-flex items-center gap-2">View All Guides <ArrowRight className="w-4 h-4" /></Link>
            </div>
          </div>
        </section>
      )}
'''
        # insert before <Footer /> or the closing div if Footer is not there
        content = content.replace('<Footer />', ui + '\n      <Footer />')
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)

def update_navbar():
    path = 'frontend/src/components/layout/Navbar.tsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'getPublishedGuides' not in content:
        content = content.replace("import React", "import { getPublishedGuides } from '../../content/guides';\nimport React")
        
        logic = '''
  const publishedGuides = getPublishedGuides();
  const showGuidesHub = publishedGuides.length >= 8 || import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';
'''
        content = content.replace("const Navbar: React.FC = () => {", "const Navbar: React.FC = () => {" + logic)
        
        # Inject the link in the mobile menu and desktop menu
        # Desktop: Find <Link to="/about" className="text-gray-600
        desktop_link = '''
            {showGuidesHub && <Link to="/guides" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Guides
            </Link>}
'''
        content = content.replace('<Link to="/about"', desktop_link + '<Link to="/about"')
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)

def update_footer():
    path = 'frontend/src/components/layout/Footer.tsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'getPublishedGuides' not in content:
        content = content.replace("import React", "import { getPublishedGuides } from '../../content/guides';\nimport React")
        
        logic = '''
  const publishedGuides = getPublishedGuides();
  const showGuidesHub = publishedGuides.length >= 8 || import.meta.env?.VITE_DEV_PUBLISH_ALL === 'true';
'''
        content = content.replace("const Footer: React.FC = () => {", "const Footer: React.FC = () => {" + logic)
        
        link = '''
              {showGuidesHub && (
                <li>
                  <Link to="/guides" className="text-base text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    Career Guides
                  </Link>
                </li>
              )}
'''
        content = content.replace('{ label: \'About Us\', href: \'/about\' },', "{ label: 'About Us', href: '/about' },\n        ...(showGuidesHub ? [{ label: 'Career Guides', href: '/guides' }] : []),")
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)

update_homepage()
update_navbar()
update_footer()
print("Updated Navbar, Footer, HomePage")
