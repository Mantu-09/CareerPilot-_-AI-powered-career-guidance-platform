import sys
import re

with open('frontend/postbuild.js', 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()

pattern = re.compile(r'// \S+ ANTI-CLOAKING: All injected content is VISIBLE to users AND bots \S+\n\s*// No display:none[\s\S]*?out = out\.replace\([^)]+\);\n\s*\}')

replacement = '''    // ANTI-CLOAKING: Injecting EXACT markup inside #root.
    let seoInjection = '';
    if (!noindex && (route.h1 || route.bodyContent)) {
      const h1Tag = route.h1 ? '<h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">' + route.h1 + '</h2>' : '';
      const bodySection = '<section class="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 px-4 sm:px-6 lg:px-8 mt-12" aria-label="About this page"><div class="max-w-7xl mx-auto"><p class="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">About This Page</p>' + h1Tag + '<div class="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed text-sm">' + (route.bodyContent || '') + '</div></div></section>';
      seoInjection = bodySection;
    }
    out = out.replace('<div id="root"></div>', '<div id="root">' + seoInjection + '</div>');'''

new_content, count = pattern.subn(replacement, content, 1)

if count > 0:
    with open('frontend/postbuild.js', 'w', encoding='utf-8') as f:
        f.write(new_content)
    print('Fixed postbuild.js successfully via Python script file')
else:
    print('Could not find match')
