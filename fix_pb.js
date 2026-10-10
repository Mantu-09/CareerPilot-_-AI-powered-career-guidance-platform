const fs = require('fs');
let content = fs.readFileSync('frontend/postbuild.js', 'utf8');

content = content.replace(/newUrls \+= \s*<url>/g, 'newUrls += <url>');
content = content.replace(/<\/url>;/g, '</url>;');
content = content.replace(/<loc>https:\/\/careerpilot\.software\/guides\/category\/<\/loc>/g, '<loc>https://careerpilot.software/guides/category/</loc>');
content = content.replace(/<loc>https:\/\/careerpilot\.software<\/loc>/g, '<loc>https://careerpilot.software</loc>');

fs.writeFileSync('frontend/postbuild.js', content);
