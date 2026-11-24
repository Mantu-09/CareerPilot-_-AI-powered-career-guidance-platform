import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Load credentials from local env file (dev only; Vercel injects env vars in production)
// NEVER loads SUPABASE_SERVICE_KEY — this function uses only the ANON public key
if (!process.env.SUPABASE_ANON_KEY && existsSync(path.join(process.cwd(), 'backend/.env'))) {
  try {
    const dotenv = readFileSync(path.join(process.cwd(), 'backend/.env'), 'utf8');
    for (const line of dotenv.split('\n')) {
      const [k, ...v] = line.trim().split('=');
      // Explicitly skip service key — anon key only
      if (k && k !== 'SUPABASE_SERVICE_KEY' && k !== 'SUPABASE_SERVICE_ROLE_KEY' && v.length) {
        process.env[k] = v.join('=');
      }
    }
  } catch {}
}

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://auvvadchtgnvgynctfwc.supabase.co';
// Uses SUPABASE_ANON_KEY (public key, safe to expose). RLS policy on cf_colleges
// restricts anon reads to id, slug, aishe_code columns only.
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';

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
  if (typeof slug === 'string' && slug.length <= 300 && !/[/\\\x00-\x1f]/.test(slug) && slug.trim()) {
    let resolved = false;

    // 1. Supabase REST lookup with ANON key (RLS policy allows id/slug/aishe_code read)
    if (SUPABASE_ANON_KEY) {
      try {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
        let filter = `or=(slug.eq.${encodeURIComponent(slug)},aishe_code.eq.${encodeURIComponent(slug)})`;
        if (isUuid) {
          filter = `or=(slug.eq.${encodeURIComponent(slug)},aishe_code.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})`;
        }
        // Select only the columns granted to anon role
        const endpoint = `${SUPABASE_URL}/rest/v1/cf_colleges?select=id,slug&${filter}&limit=1`;
        const sbRes = await fetch(endpoint, {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          },
          signal: AbortSignal.timeout(5000)
        });
        if (sbRes.ok) {
          const rows = await sbRes.json();
          if (Array.isArray(rows) && rows.length > 0) {
            status = 200; // College exists in DB
          } else {
            status = 404; // Supabase positively confirmed: slug not found
          }
          resolved = true;
        }
        // If sbRes is not ok (e.g. 401, 403, 5xx) fall through to upstream
      } catch {
        // Network error — fall through to upstream
      }
    }

    // 2. Upstream Render backend fallback (secondary source when Supabase is unavailable)
    if (!resolved) {
      try {
        const upstream = await fetch('https://careerpilot-apii.onrender.com/api/v1/colleges/' + encodeURIComponent(slug), {
          redirect: 'error', signal: AbortSignal.timeout(5000)
        });
        if (upstream.status === 404) {
          status = 404; // Upstream confirms not found
        } else if (upstream.ok) {
          const body = await upstream.json();
          status = body.success && body.data?.id ? 200 : 503;
        } else {
          // Upstream returned an error — do NOT 404; we don't know if college exists
          status = 503;
        }
      } catch {
        // Both Supabase and Render are unavailable.
        // Return 503 (SPA shell with noindex) — never 404 on uncertainty.
        status = 503;
      }
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, follow');
  res.setHeader('Cache-Control', status === 503 ? 'no-store' : 'public, max-age=0, s-maxage=60');
  if (status === 503) res.setHeader('Retry-After', '60');
  // 503 → SPA shell (200 response, noindex header above); 404 → 404 page; 200 → SPA shell
  const htmlFile = status === 404 ? '404.html' : 'spa-noindex.html';
  const html = await shell(htmlFile);
  // For 503: return 200 with noindex (not 503) so Googlebot doesn't penalise temporarily unavailable colleges
  const httpStatus = status === 503 ? 200 : status;
  return res.status(httpStatus).end(req.method === 'HEAD' ? undefined : html);
}
