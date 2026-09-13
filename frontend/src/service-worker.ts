/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, NetworkFirst, CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope;

// Take control immediately on install
self.skipWaiting();
clientsClaim();

// Precache all static assets injected by InjectManifest
precacheAndRoute(self.__WB_MANIFEST);

// ── SPA Shell Navigation ─────────────────────────────────────────────────────
// For any navigation request, return the cached index.html (SPA behaviour)
const fileExtensionRegexp = new RegExp('/[^/?]+\\.[^/]+$');
registerRoute(({ request, url }: { request: Request; url: URL }) => {
  if (request.mode !== 'navigate') return false;
  if (url.pathname.startsWith('/_')) return false;
  if (url.pathname.match(fileExtensionRegexp)) return false;
  return true;
}, createHandlerBoundToURL(process.env.PUBLIC_URL + '/index.html'));

// ── Runtime Caching: AI Search API ──────────────────────────────────────────
registerRoute(
  ({ url }) => url.pathname.includes('/api/v1/ai/search'),
  new StaleWhileRevalidate({
    cacheName: 'api-search-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 3600 }),
    ],
  })
);

// ── Runtime Caching: Profile Data ───────────────────────────────────────────
registerRoute(
  ({ url }) => url.pathname.includes('/api/v1/profile'),
  new NetworkFirst({
    cacheName: 'profile-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 5, maxAgeSeconds: 300 }),
    ],
  })
);

// ── Runtime Caching: College / Teacher / Paper list pages ───────────────────
registerRoute(
  ({ url }) =>
    url.pathname.includes('/api/v1/colleges') ||
    url.pathname.includes('/api/v1/teachers') ||
    url.pathname.includes('/api/v1/papers'),
  new StaleWhileRevalidate({
    cacheName: 'listing-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 600 }),
    ],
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
    plugins: [
      new ExpirationPlugin({ maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 }),
    ],
  })
);

// ── Runtime Caching: Images (Cloudinary / Unsplash) ──────────────────────────
registerRoute(
  ({ url }) =>
    url.origin === 'https://res.cloudinary.com' ||
    url.origin === 'https://images.unsplash.com',
  new CacheFirst({
    cacheName: 'image-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 30 }),
    ],
  })
);

// ── Push Notifications ────────────────────────────────────────────────────────

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let data: {
    title?: string;
    body?: string;
    icon?: string;
    badge?: string;
    vibrate?: number[];
    data?: { url?: string; actionPrompt?: string };
    actions?: Array<{ action: string; title: string }>;
  };

  try {
    data = event.data.json();
  } catch {
    data = { title: 'CareerPilot', body: event.data.text() };
  }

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
      // Collapse duplicate notifications from the same topic
      tag:            'careerpilot-alert',
      renotify:       true,
      requireInteraction: false,
    } as NotificationOptions),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  // Both 'open' action and tapping the notification body navigate to AI chat
  const notifData  = event.notification.data as { url?: string; actionPrompt?: string } | undefined;
  const actionPrompt = notifData?.actionPrompt ?? '';
  const targetUrl  = actionPrompt
    ? `/ai-chat?q=${encodeURIComponent(actionPrompt)}`
    : (notifData?.url || '/ai-chat');

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Focus existing open tab if possible
        for (const client of clientList) {
          if (client.url.includes('/ai-chat') && 'focus' in client) {
            return client.focus();
          }
        }
        // Otherwise open a new window
        return self.clients.openWindow(targetUrl);
      }),
  );
});
