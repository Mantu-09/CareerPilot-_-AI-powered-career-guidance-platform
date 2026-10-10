import os
import re

def hide_navbar():
    path = 'frontend/src/components/layout/Navbar.tsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    if 'VITE_ENABLE_LISTINGS' not in content:
        # Add the env variable at the top of the component or before menuConfig
        content = content.replace('const menuConfig = {', "const ENABLE_LISTINGS = import.meta.env.VITE_ENABLE_LISTINGS === 'true';\n\nconst menuConfig = {")
        
        # Replace lines in menuConfig
        content = re.sub(r'(\{ to: \'/teachers\'.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        content = re.sub(r'(\{ to: \'/counselors\'.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        content = re.sub(r'(\{ to: \'/colleges\'.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        content = re.sub(r'(\{ to: \'/colleges\?.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print('Navbar updated')

def hide_footer():
    path = 'frontend/src/components/layout/Footer.tsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
        
    if 'VITE_ENABLE_LISTINGS' not in content:
        content = content.replace('const Footer: React.FC = () => {', "const ENABLE_LISTINGS = import.meta.env.VITE_ENABLE_LISTINGS === 'true';\n\nconst Footer: React.FC = () => {")
        
        # It has links like { label: 'Top Colleges', href: '/colleges' }
        content = re.sub(r'(\{ label: \'.*?\', href: \'/colleges\' \},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        content = re.sub(r'(\{ label: \'.*?\', href: \'/teachers\' \},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        content = re.sub(r'(\{ label: \'.*?\', href: \'/counselors\' \},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content)
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print('Footer updated')

def hide_homepage():
    path = 'frontend/src/pages/HomePage.tsx'
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
        
    if 'VITE_ENABLE_LISTINGS' not in content:
        content = content.replace('const HomePage: React.FC = () => {', "const ENABLE_LISTINGS = import.meta.env.VITE_ENABLE_LISTINGS === 'true';\n\nconst HomePage: React.FC = () => {")
        
        # Features array
        content = re.sub(r'(\{.*?to: \'/teachers\'.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content, flags=re.DOTALL)
        content = re.sub(r'(\{.*?to: \'/colleges\'.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content, flags=re.DOTALL)
        content = re.sub(r'(\{.*?to: \'/counselors\'.*?\},)', r'...(ENABLE_LISTINGS ? [\1] : []),', content, flags=re.DOTALL)
        
        # Hero Buttons
        content = content.replace('<Link to="/colleges"', '{ENABLE_LISTINGS && <Link to="/colleges"')
        content = content.replace('Find Your College\n              </Link>', 'Find Your College\n              </Link>}')
        content = content.replace('<Link to="/teachers"', '{ENABLE_LISTINGS && <Link to="/teachers"')
        content = content.replace('Find a Mentor\n              </Link>', 'Find a Mentor\n              </Link>}')
        
        with open(path, 'w', encoding='utf-8') as f:
            f.write(content)
        print('HomePage updated')

hide_navbar()
hide_footer()
hide_homepage()
