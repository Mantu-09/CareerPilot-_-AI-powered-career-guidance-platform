import { readFile } from 'node:fs/promises';
import path from 'node:path';

async function shell(filename) {
  for (const dir of ['build', 'frontend/build']) {
    try {
      return await readFile(path.join(process.cwd(), dir, filename), 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  throw new Error('College route HTML missing from function bundle');
}

// Static profiles are served by the CDN first. Slugs, UUIDs and AISHE codes
// outside the prerendered set use the same lookup as the interactive directory.
export default async function collegeProfile(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).end();
  }
  const slug = req.query.slug;
  let status = 404;
  if (typeof slug === 'string' && slug.length <= 300 && !/[\/\\\x00-\x1f]/.test(slug) && slug.trim()) {
    try {
      const upstream = await fetch('https://careerpilot-apii.onrender.com/api/v1/colleges/' + encodeURIComponent(slug), {
        redirect: 'error', signal: AbortSignal.timeout(7000)
      });
      if (upstream.status === 404) {
        status = 404;
      } else if (upstream.ok) {
        const body = await upstream.json();
        status = body.success && body.data?.id ? 200 : 503;
      } else {
        status = 503;
      }
    } catch {
      status = 503;
    }
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, follow');
  res.setHeader('Cache-Control', status === 503 ? 'no-store' : 'public, max-age=0, s-maxage=60');
  if (status === 503) res.setHeader('Retry-After', '60');
  const html = await shell(status === 404 ? '404.html' : 'spa-noindex.html');
  return res.status(status).end(req.method === 'HEAD' ? undefined : html);
}
