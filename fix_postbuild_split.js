const fs = require('fs');
let content = fs.readFileSync('frontend/postbuild.js', 'utf8');

const s1 = content.split('//  ANTI-CLOAKING: All injected content is VISIBLE to users AND bots ');
if (s1.length === 2) {
    const s2 = s1[1].split('// ANTI-CLOAKING: visible to all users, not hidden.');
    
    const replacement = 
    // ANTI-CLOAKING: Injecting EXACT markup inside #root.
    let seoInjection = '';
    if (!noindex && (route.h1 || route.bodyContent)) {
      const h1Tag = route.h1 ? '<h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4 leading-snug">' + route.h1 + '</h2>' : '';
      const bodySection = '<section class="bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 px-4 sm:px-6 lg:px-8 mt-12" aria-label="About this page"><div class="max-w-7xl mx-auto"><p class="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">About This Page</p>' + h1Tag + '<div class="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed text-sm">' + (route.bodyContent || '') + '</div></div></section>';
      seoInjection = bodySection;
    }
    out = out.replace('<div id="root"></div>', '<div id="root">' + seoInjection + '</div>');
    ;
    
    content = s1[0] + replacement + '\n    // ANTI-CLOAKING: visible to all users, not hidden.' + s2[1];
    fs.writeFileSync('frontend/postbuild.js', content, 'utf8');
    console.log('Fixed postbuild.js successfully via split');
} else {
    console.log('Could not find split points');
}
