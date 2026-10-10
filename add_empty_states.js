const fs = require('fs');

function addEmptyState(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Add Helmet import if missing
    if (!content.includes('import { Helmet }')) {
        content = content.replace('import React', "import { Helmet } from 'react-helmet-async';\nimport React");
    }
    
    // 1. Find the place to inject
    // Let's inject it right after the loading check
    let target = 'if (loading)';
    if (!content.includes(target)) {
        console.log('Could not find loading block in', filePath);
        return;
    }
    
    // Identify array name based on file
    let arrName = 'colleges';
    if (filePath.includes('Teacher')) arrName = 'teachers';
    if (filePath.includes('Counselor')) arrName = 'counselors';
    
    // We want to add an empty state UI if !loading and array is empty
    let emptyStateUi = 
  if (!loading && .length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <Helmet><meta name="robots" content="noindex" /></Helmet>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">We're adding verified listings soon</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md">Our team is working hard to bring you the best options. Please check back later.</p>
      </div>
    );
  }
;
    
    if (content.includes('adding verified listings soon')) {
        console.log('Already added empty state to', filePath);
        return;
    }
    
    // Insert before return (
    const returnIndex = content.indexOf('return (');
    if (returnIndex > -1) {
        content = content.substring(0, returnIndex) + emptyStateUi + content.substring(returnIndex);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Added empty state to', filePath);
    }
}

addEmptyState('frontend/src/pages/CollegesPage.tsx');
addEmptyState('frontend/src/pages/TeacherSearchPage.tsx');
addEmptyState('frontend/src/pages/CounselorSearchPage.tsx');
