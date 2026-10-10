const fs = require('fs');
const postbuild = fs.readFileSync('frontend/postbuild.js', 'utf8');

const startIndex = postbuild.indexOf('const PUBLIC_ROUTES = [');
const endIndex = postbuild.indexOf('const NOINDEX_ROUTES = [');

let routesStr = postbuild.substring(startIndex + 'const PUBLIC_ROUTES = '.length, endIndex).trim();
if (routesStr.endsWith(';')) routesStr = routesStr.slice(0, -1);
routesStr = routesStr.replace(/DEFAULT_OG_IMAGE/g, '""');

const BASE_URL = 'https://careerpilot.software';
const routesList = eval(routesStr);

const reactData = routesList.map(r => ({
  path: r.path,
  title: r.title,
  description: r.description,
  h1: r.h1 || '',
  bodyContent: r.bodyContent || ''
}));

if (!fs.existsSync('frontend/src/data')) fs.mkdirSync('frontend/src/data');
fs.writeFileSync('frontend/src/data/seoRoutes.json', JSON.stringify(reactData, null, 2));
console.log('Created frontend/src/data/seoRoutes.json successfully.');
