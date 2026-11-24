import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Load credentials if available in local environment file
if (!process.env.SUPABASE_SERVICE_KEY && existsSync(path.join(process.cwd(), 'backend/.env'))) {
  try {
    const dotenv = readFileSync(path.join(process.cwd(), 'backend/.env'), 'utf8');
    for (const line of dotenv.split('\n')) {
      const [k, ...v] = line.trim().split('=');
      if (k && v.length) process.env[k] = v.join('=');
    }
  } catch {}
}

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://auvvadchtgnvgynctfwc.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || '';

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
    let resolved = false;

    // 1. Direct Supabase REST lookup (primary, high-availability data source)
    if (SUPABASE_KEY) {
      try {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
        let filter = `or=(slug.eq.${encodeURIComponent(slug)},aishe_code.eq.${encodeURIComponent(slug)})`;
        if (isUuid) {
          filter = `or=(slug.eq.${encodeURIComponent(slug)},aishe_code.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})`;
        }
        const endpoint = `${SUPABASE_URL}/rest/v1/cf_colleges?select=id,slug&${filter}&limit=1`;
        const sbRes = await fetch(endpoint, {
          headers: {
            'apikey': SUPABASE_KEY,
            'Authorization': `Bearer ${SUPABASE_KEY}`
          },
          signal: AbortSignal.timeout(5000)
        });
        if (sbRes.ok) {
          const rows = await sbRes.json();
          if (Array.isArray(rows) && rows.length > 0) {
            status = 200;
          } else {
            status = 404;
          }
          resolved = true;
        }
      } catch {
        // Fall back to upstream if Supabase query fails
      }
    }

    // 2. Upstream Render backend fallback (if alive and Supabase wasn't resolved)
    if (!resolved) {
      try {
        const upstream = await fetch('https://careerpilot-apii.onrender.com/api/v1/colleges/' + encodeURIComponent(slug), {
          redirect: 'error', signal: AbortSignal.timeout(5000)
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
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, follow');
  res.setHeader('Cache-Control', status === 503 ? 'no-store' : 'public, max-age=0, s-maxage=60');
  if (status === 503) res.setHeader('Retry-After', '60');
  const html = await shell(status === 404 ? '404.html' : 'spa-noindex.html');
  return res.status(status).end(req.method === 'HEAD' ? undefined : html);
}
