import { readFile } from 'node:fs/promises';
import path from 'node:path';

const NOTES_API_BASE = process.env.NOTES_API_URL || 'https://careerpilot-apii.onrender.com/api/notes';

async function shell(filename) {
  for (const dir of ['build', 'frontend/build', '../frontend/build']) {
    try {
      return await readFile(path.join(process.cwd(), dir, filename), 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  throw new Error('Notes route HTML missing from function bundle');
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default async function notesStream(req, res) {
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
  let lookupSource = 'notfound';
  let canonicalSlug = slug;
  let streamName = '';

  const isValidSlugShape =
    typeof slug === 'string' &&
    slug.length > 0 &&
    slug.length <= 150 &&
    /^[a-z0-9][a-z0-9_-]*$/.test(slug);

  if (isValidSlugShape) {
    try {
      const upstream = await fetch(`${NOTES_API_BASE.replace(/\/+$/, '')}/streams`, {
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
      });
      if (upstream.ok) {
        const body = await upstream.json();
        const streams = Array.isArray(body?.data)
          ? body.data
          : Array.isArray(body)
            ? body
            : null;
        if (Array.isArray(streams)) {
          const matched = streams.find(
            (s) =>
              String(s?.slug || '').trim().toLowerCase() === slug ||
              String(s?.id || '').trim().toLowerCase() === slug
          );
          if (matched) {
            status = 200;
            lookupSource = 'api';
            canonicalSlug = String(matched.slug || slug).trim().toLowerCase();
            streamName = String(matched.name || '').trim();
          } else {
            status = 404;
            lookupSource = 'notfound';
          }
        } else {
          status = 503;
          lookupSource = 'fallback';
        }
      } else {
        status = 503;
        lookupSource = 'fallback';
      }
    } catch {
      status = 503;
      lookupSource = 'fallback';
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', status === 404 ? 'noindex, nofollow' : 'noindex, follow');
  res.setHeader('X-Notes-Lookup', lookupSource);
  res.setHeader('Cache-Control', status === 503 ? 'no-store' : 'public, max-age=0, s-maxage=300');
  if (status === 503) res.setHeader('Retry-After', '60');

  const htmlFile = status === 404 ? '404.html' : 'spa-noindex.html';
  const displayStream = streamName || canonicalSlug.replace(/[-_]+/g, ' ');
  const resolvedTitle = `${escapeHtml(displayStream)} Handwritten Notes | CareerPilot`;
  const resolvedDesc = `Browse student handwritten study notes and summaries for ${escapeHtml(displayStream)} on CareerPilot.`;
  const canonicalUrl = canonicalSlug
    ? `https://careerpilot.software/notes/${encodeURIComponent(canonicalSlug)}`
    : '';

  let html = '';
  try {
    html = await shell(htmlFile);
  } catch {
    html = status === 404
      ? '<!DOCTYPE html><html><head><title>404 Not Found</title><meta name="robots" content="noindex, nofollow" /></head><body><h1>404 Not Found</h1></body></html>'
      : `<!DOCTYPE html><html><head><title>${resolvedTitle}</title><meta name="description" content="${resolvedDesc}" /><meta name="robots" content="noindex, follow" />${canonicalUrl ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />` : ''}</head><body></body></html>`;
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
    html = html.replace(/<meta\s+property=["']og:title["'][^>]*>/i, `<meta property="og:title" content="${resolvedTitle}" />`);
    html = html.replace(/<meta\s+property=["']og:description["'][^>]*>/i, `<meta property="og:description" content="${resolvedDesc}" />`);
    html = html.replace(/<meta\s+name=["']twitter:title["'][^>]*>/i, `<meta name="twitter:title" content="${resolvedTitle}" />`);
    html = html.replace(/<meta\s+name=["']twitter:description["'][^>]*>/i, `<meta name="twitter:description" content="${resolvedDesc}" />`);
    if (canonicalUrl) {
      const escapedCanonical = escapeHtml(canonicalUrl);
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

  const httpStatus = status === 503 ? 200 : status;
  return res.status(httpStatus).end(req.method === 'HEAD' ? undefined : html);
}
