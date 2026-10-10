import os

def add_empty_state(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    if 'import { Helmet }' not in content:
        content = content.replace('import React', 'import { Helmet } from \"react-helmet-async\";\nimport React')

    arr_name = 'colleges'
    if 'Teacher' in file_path:
        arr_name = 'teachers'
    if 'Counselor' in file_path:
        arr_name = 'counselors'

    empty_state_ui = f'''
  if (!loading && {arr_name}.length === 0) {{
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <Helmet><meta name="robots" content="noindex" /></Helmet>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">We\\'re adding verified listings soon</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md">Our team is working hard to bring you the best options. Please check back later.</p>
      </div>
    );
  }}
'''

    if 'adding verified listings soon' in content:
        print('Already added to', file_path)
        return

    idx = content.rfind('\n  return (')
    if idx != -1:
        idx = idx + 1
        content = content[:idx] + empty_state_ui + content[idx:]
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(content)
        print('Added empty state to', file_path)

add_empty_state('frontend/src/pages/CollegesPage.tsx')
add_empty_state('frontend/src/pages/TeacherSearchPage.tsx')
add_empty_state('frontend/src/pages/CounselorSearchPage.tsx')
