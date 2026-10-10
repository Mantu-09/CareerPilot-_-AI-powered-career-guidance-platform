const fs = require('fs');
let content = fs.readFileSync('frontend/postbuild.js', 'utf8');

const startStr = '// ?? ANTI-CLOAKING: All injected content is VISIBLE to users AND bots ??';
const endStr = '    // Inject static internal links nav';

const startIndex = content.indexOf(startStr);
const endIndex = content.indexOf(endStr);

if (startIndex > -1 && endIndex > -1) {
  const newBlock =     // ?? ANTI-CLOAKING: Injecting EXACT markup matching the React OnPageSEOBlock inside #root.
    let seoInjection = '';
    if (!noindex && (route.h1 || route.bodyContent)) {
      const h1Tag = route.h1
        ? '<h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">' + route.h1 + '</h2>'
        : '';
      const bodySection = '<section class="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 px-4 sm:px-6 lg:px-8 mt-12" aria-label="About this page"><div class="max-w-7xl mx-auto"><p class="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">About This Page</p>' + h1Tag + '<div class="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed text-sm">' + (route.bodyContent || '') + '</div></div></section>';
      seoInjection = bodySection;
    }
    
    // Inject into <div id="root">
    out = out.replace('<div id="root"></div>', '<div id="root">' + seoInjection + '</div>');\n\n;
  content = content.substring(0, startIndex) + newBlock + content.substring(endIndex);
  fs.writeFileSync('frontend/postbuild.js', content);
  console.log('Fixed postbuild.js successfully');
} else {
  console.log('Could not find boundaries');
}
