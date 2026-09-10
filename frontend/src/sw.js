/* eslint-disable no-restricted-globals */
import { clientsClaim, skipWaiting } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { StaleWhileRevalidate, NetworkFirst, CacheFirst } from 'workbox-strategies';

// ── SW Version — bump this to force all browsers to install the new SW ────────
// Bumped: 2026-09-10 — fix no-response loop caused by stale SW after Render outage
const SW_VERSION = '2026-09-10-v3';
console.log(`[SW] CareerPilot Service Worker ${SW_VERSION}`);

// Take control immediately — no waiting for page reload
skipWaiting();
clientsClaim();

// Listen for SKIP_WAITING message from the page's recovery script
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Remove precaches from old SW versions so stale assets don't block the new SW
cleanupOutdatedCaches();

// Precache all static assets — Workbox injects the manifest here at build time.
precacheAndRoute(self.__WB_MANIFEST || []);

// ── SPA Shell Navigation ──────────────────────────────────────────────────────
// NetworkFirst: tries network, falls back to cache.
// If BOTH fail (offline or server error), return a minimal offline page
// so users see something useful instead of an empty error.
//
// Root cause of the no-response loop:
//   The site went down → SW had no cached index.html → network also failed
//   → NetworkFirst threw "no-response" on every navigation request in a loop.
//
// Fix: wrap in a try/catch and return an inline offline fallback page.
const OFFLINE_FALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CareerPilot — Offline</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
           background: #0f172a; color: #e2e8f0; display: flex;
           align-items: center; justify-content: center; min-height: 100vh; text-align: center; padding: 24px; }
    .card { background: #1e293b; border-radius: 16px; padding: 40px; max-width: 400px; }
    h1 { font-size: 24px; font-weight: 700; margin-bottom: 12px; color: #fff; }
    p  { font-size: 15px; color: #94a3b8; line-height: 1.6; margin-bottom: 24px; }
    button { background: #6366f1; color: #fff; border: none; padding: 12px 28px;
             border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; }
    button:hover { background: #4f46e5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>You're Offline</h1>
    <p>CareerPilot can't be reached right now. Check your connection and try again.</p>
    <button onclick="window.location.reload()">Try Again</button>
  </div>
</body>
</html>`;

const OFFLINE_RESPONSE = new Response(OFFLINE_FALLBACK_HTML, {
  status: 200,
  headers: { 'Content-Type': 'text/html; charset=utf-8' },
});

const fileExtensionRegexp = new RegExp('/[^/?]+\\.[^/]+$');

registerRoute(
  ({ request, url }) => {
    if (request.mode !== 'navigate') return false;
    if (url.pathname.startsWith('/_')) return false;
    if (url.pathname.match(fileExtensionRegexp)) return false;
    return true;
  },
  async ({ request, url }) => {
    try {
      // Try network first (fast path when online)
      const networkResponse = await fetch(request);
      if (networkResponse && networkResponse.ok) {
        // Cache the successful response for offline use
        const cache = await caches.open('html-shell-v2');
        cache.put(request, networkResponse.clone());
        return networkResponse;
      }
    } catch (_networkError) {
      // Network failed — try cache
    }

    // Network failed or returned non-OK — try cache
    try {
      const cache = await caches.open('html-shell-v2');
      const cached = await cache.match(request) || await cache.match('/');
      if (cached) return cached;
    } catch (_cacheError) {
      // Cache also failed
    }

    // Both failed — return offline fallback page instead of throwing no-response
    return OFFLINE_RESPONSE.clone();
  }
);

// ── Runtime Caching: AI Search API ───────────────────────────────────────────
registerRoute(
  ({ url }) => url.pathname.includes('/api/v1/ai/search'),
  new StaleWhileRevalidate({
    cacheName: 'api-search-cache',
    plugins: [new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 3600 })],
  })
);

// ── Runtime Caching: Profile Data ────────────────────────────────────────────
registerRoute(
  ({ url }) => url.pathname.includes('/api/v1/profile'),
  new NetworkFirst({
    cacheName: 'profile-cache',
    plugins: [new ExpirationPlugin({ maxEntries: 5, maxAgeSeconds: 300 })],
  })
);

// ── Runtime Caching: Listings ─────────────────────────────────────────────────
registerRoute(
  ({ url }) =>
    url.pathname.includes('/api/v1/colleges') ||
    url.pathname.includes('/api/v1/teachers') ||
    url.pathname.includes('/api/v1/papers'),
  new StaleWhileRevalidate({
    cacheName: 'listing-cache',
    plugins: [new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 600 })],
  })
);

// ── Runtime Caching: Google Fonts ────────────────────────────────────────────
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({ cacheName: 'google-fonts-stylesheets' })
);
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts-webfonts',
    plugins: [new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 })],
  })
);

// ── Runtime Caching: Images ───────────────────────────────────────────────────
registerRoute(
  ({ url }) =>
    url.origin === 'https://res.cloudinary.com' ||
    url.origin === 'https://images.unsplash.com',
  new CacheFirst({
    cacheName: 'image-cache',
    plugins: [new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 })],
  })
);

// ── Push Notifications ────────────────────────────────────────────────────────
self.addEventListener('push', (event) => {
  if (!event.data) return;
  let data;
  try { data = event.data.json(); }
  catch { data = { title: 'CareerPilot', body: event.data.text() }; }

  event.waitUntil(
    self.registration.showNotification(data.title || 'CareerPilot', {
      body:    data.body    || 'You have a new update',
      icon:    data.icon    || '/icons/icon-192.png',
      badge:   data.badge   || '/icons/icon-72.png',
      vibrate: data.vibrate || [200, 100, 200],
      data:    data.data    || {},
      actions: data.actions || [
        { action: 'open',    title: 'Ask CareerPilot' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
      tag: 'careerpilot-alert',
      renotify: true,
      requireInteraction: false,
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const notifData    = event.notification.data;
  const actionPrompt = notifData?.actionPrompt ?? '';
  const targetUrl    = actionPrompt
    ? `/ai-chat?q=${encodeURIComponent(actionPrompt)}`
    : (notifData?.url || '/ai-chat');

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes('/ai-chat') && 'focus' in client) return client.focus();
        }
        return self.clients.openWindow(targetUrl);
      })
  );
});
