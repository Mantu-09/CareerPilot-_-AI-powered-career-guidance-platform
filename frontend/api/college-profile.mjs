import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

// Helper to check if a JWT has role 'anon' (never service_role)
function isAnonKey(token) {
  if (!token || typeof token !== 'string') return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
    return payload.role === 'anon';
  } catch {
    return false;
  }
}

// Load credentials from local env file (dev only; Vercel injects env vars in production)
// NEVER loads SUPABASE_SERVICE_KEY — this function uses only the ANON public key
if (existsSync(path.join(process.cwd(), 'backend/.env'))) {
  try {
    const dotenv = readFileSync(path.join(process.cwd(), 'backend/.env'), 'utf8');
    for (const line of dotenv.split('\n')) {
      const [k, ...v] = line.trim().split('=');
      // Explicitly skip service key — anon key only
      if (k && k !== 'SUPABASE_SERVICE_KEY' && k !== 'SUPABASE_SERVICE_ROLE_KEY' && v.length) {
        if (!process.env[k]) {
          process.env[k] = v.join('=');
        }
      }
    }
  } catch {}
}

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://auvvadchtgnvgynctfwc.supabase.co';

// Resolves anon key from supported env var names.
// If generic SUPABASE_KEY is used, we verify its role is strictly 'anon'.
function getAnonKey() {
  const candidates = [
    process.env.SUPABASE_ANON_KEY,
    process.env.VITE_SUPABASE_ANON_KEY,
    process.env.REACT_APP_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ];
  for (const c of candidates) {
    if (c && typeof c === 'string' && c.trim()) return c.trim();
  }
  if (process.env.SUPABASE_KEY && isAnonKey(process.env.SUPABASE_KEY)) {
    return process.env.SUPABASE_KEY.trim();
  }
  return '';
}

async function shell(filename) {
  for (const dir of ['build', 'frontend/build', '../frontend/build']) {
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
  const rawSlug = req.query?.slug;
  const slug = typeof rawSlug === 'string'
    ? (() => {
        try {
          return decodeURIComponent(rawSlug);
        } catch {
          return rawSlug;
        }
      })().trim().replace(/^\/+|\/+$/g, '').toLowerCase()
    : '';
  let status = 404;
  let lookupSource = 'notfound'; // 'supabase' | 'fallback' | 'notfound'
  let lookupReason = 'not-found'; // 'no-anon-key' | 'supabase-http-<status>' | 'supabase-network-error' | 'upstream-error' | 'ok' | 'not-found'
  let canonicalSlug = slug;
  let collegeName = '';

  if (typeof slug === 'string' && slug.length <= 300 && !/[/\\\x00-\x1f]/.test(slug) && slug.trim()) {
    let resolved = false;
    let primaryFailureReason = '';
    const anonKey = getAnonKey();

    // 1. Supabase REST lookup with ANON key (RLS policy allows id/slug/aishe_code read)
    if (anonKey) {
      let sbRes;
      try {
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
        let filter = `or=(slug.eq.${encodeURIComponent(slug)},aishe_code.eq.${encodeURIComponent(slug)})`;
        if (isUuid) {
          filter = `or=(slug.eq.${encodeURIComponent(slug)},aishe_code.eq.${encodeURIComponent(slug)},id.eq.${encodeURIComponent(slug)})`;
        }
        // Select only the columns granted to anon role
        const endpoint = `${SUPABASE_URL}/rest/v1/cf_colleges?select=id,slug&${filter}&limit=1`;
        sbRes = await fetch(endpoint, {
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${anonKey}`
          },
          signal: AbortSignal.timeout(5000)
        });
      } catch {
        // Network error — fall through to upstream
        primaryFailureReason = 'supabase-network-error';
      }

      if (sbRes) {
        if (sbRes.ok) {
          try {
            const rows = await sbRes.json();
            if (Array.isArray(rows) && rows.length > 0) {
              status = 200; // College exists in DB
              if (rows[0]?.slug) {
                canonicalSlug = String(rows[0].slug).trim().replace(/^\/+|\/+$/g, '').toLowerCase();
              }
              if (rows[0]?.name) {
                collegeName = String(rows[0].name).trim();
              }
              lookupSource = 'supabase';
              lookupReason = 'ok';
              resolved = true;
            } else if (Array.isArray(rows)) {
              status = 404; // Supabase positively confirmed: slug not found
              lookupSource = 'notfound';
              lookupReason = 'not-found';
              resolved = true;
            }
          } catch {
            // Unexpected non-JSON 200 response from proxy — fall through to upstream
          }
        } else {
          // HTTP error (e.g. 401, 403, 5xx) — fall through to upstream and preserve status code
          primaryFailureReason = `supabase-http-${sbRes.status}`;
        }
      }
    } else {
      primaryFailureReason = 'no-anon-key';
    }

    // 2. Upstream Render backend fallback (secondary source when Supabase is unavailable)
    if (!resolved) {
      try {
        const upstream = await fetch('https://careerpilot-apii.onrender.com/api/v1/colleges/' + encodeURIComponent(slug), {
          redirect: 'error', signal: AbortSignal.timeout(5000)
        });
        if (upstream.status === 404) {
          status = 404; // Upstream confirms not found
          lookupSource = 'notfound';
          lookupReason = 'not-found';
        } else if (upstream.ok) {
          const body = await upstream.json();
          if (body.success && body.data?.id) {
            status = 200;
            if (body.data?.slug) {
              canonicalSlug = String(body.data.slug).trim().replace(/^\/+|\/+$/g, '').toLowerCase();
            }
            if (body.data?.name) {
              collegeName = String(body.data.name).trim();
            }
            lookupSource = 'fallback';
            lookupReason = 'ok';
          } else {
            status = 503;
            lookupSource = 'fallback';
            lookupReason = primaryFailureReason || 'upstream-error';
          }
        } else {
          // Upstream returned an error — do NOT 404; we don't know if college exists
          status = 503;
          lookupSource = 'fallback';
          lookupReason = primaryFailureReason || 'upstream-error';
        }
      } catch {
        // Both Supabase and Render are unavailable.
        // Return 503 (SPA shell with noindex) — never 404 on uncertainty.
        status = 503;
        lookupSource = 'fallback';
        lookupReason = primaryFailureReason || 'upstream-error';
      }
    }
  } else {
    status = 404;
    lookupSource = 'notfound';
    lookupReason = 'not-found';
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, follow');
  res.setHeader('X-College-Lookup', lookupSource);
  res.setHeader('X-College-Lookup-Reason', lookupReason);
  res.setHeader('Cache-Control', status === 503 ? 'no-store' : 'public, max-age=0, s-maxage=60');
  if (status === 503) res.setHeader('Retry-After', '60');

  // 503 -> SPA shell (200 response, noindex header above); 404 -> 404 page; 200 -> SPA shell
  const htmlFile = status === 404 ? '404.html' : 'spa-noindex.html';
  const escapeHtmlAttr = (s) =>
    String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  const formatSlugLabel = (s) =>
    String(s || '')
      .split('-')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  const displayLabel = collegeName || (canonicalSlug ? formatSlugLabel(canonicalSlug) : 'College Directory Record');
  const resolvedTitle = `${escapeHtmlAttr(displayLabel)} | CareerPilot College Directory`;
  const resolvedDesc = `${escapeHtmlAttr(displayLabel)} institutional profile and directory reference on CareerPilot. Verified admission and statutory details appear where published.`;
  const canonicalUrl = canonicalSlug
    ? `https://careerpilot.software/colleges/${encodeURIComponent(canonicalSlug).replace(/%2F/gi, '/')}`
    : '';

  let html = '';
  try {
    html = await shell(htmlFile);
  } catch {
    html = status === 404
      ? '<!DOCTYPE html><html><head><title>404 Not Found</title><meta name="robots" content="noindex,nofollow" /></head><body><h1>404 Not Found</h1></body></html>'
      : `<!DOCTYPE html><html><head><title>${resolvedTitle}</title><meta name="description" content="${resolvedDesc}" /><meta name="robots" content="noindex, follow" />${canonicalUrl ? `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />` : ''}</head><body></body></html>`;
  }

  if (status === 404) {
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');
  } else {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${resolvedTitle}</title>`);
    const descTag = `<meta name="description" content="${resolvedDesc}" />`;
    if (/<meta\s+name=["']description["'][^>]*>/i.test(html)) {
      html = html.replace(/<meta\s+name=["']description["'][^>]*>/i, descTag);
    } else {
      html = html.replace(/<\/head>/i, `  ${descTag}\n</head>`);
    }
    const ogTitleTag = `<meta property="og:title" content="${resolvedTitle}" />`;
    const ogDescTag = `<meta property="og:description" content="${resolvedDesc}" />`;
    const twTitleTag = `<meta name="twitter:title" content="${resolvedTitle}" />`;
    const twDescTag = `<meta name="twitter:description" content="${resolvedDesc}" />`;
    html = html.replace(/<meta\s+property=["']og:title["'][^>]*>/i, ogTitleTag);
    html = html.replace(/<meta\s+property=["']og:description["'][^>]*>/i, ogDescTag);
    html = html.replace(/<meta\s+name=["']twitter:title["'][^>]*>/i, twTitleTag);
    html = html.replace(/<meta\s+name=["']twitter:description["'][^>]*>/i, twDescTag);
    if (canonicalUrl) {
      const escapedCanonical = escapeHtmlAttr(canonicalUrl);
      const canonicalTag = `<link rel="canonical" href="${escapedCanonical}" />`;
      const ogUrlTag = `<meta property="og:url" content="${escapedCanonical}" />`;
      if (/<link\s+rel=["']canonical["'][^>]*>/i.test(html)) {
        html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
      } else {
        html = html.replace(/<\/head>/i, `  ${canonicalTag}\n</head>`);
      }
      if (/<meta\s+property=["']og:url["'][^>]*>/i.test(html)) {
        html = html.replace(/<meta\s+property=["']og:url["'][^>]*>/i, ogUrlTag);
      } else {
        html = html.replace(/<\/head>/i, `  ${ogUrlTag}\n</head>`);
      }
    }
  }

  // For 503: return 200 with noindex (not 503) so Googlebot doesn't penalise temporarily unavailable colleges
  const httpStatus = status === 503 ? 200 : status;
  return res.status(httpStatus).end(req.method === 'HEAD' ? undefined : html);
}
