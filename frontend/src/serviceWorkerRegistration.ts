// Service Worker Registration with workbox-window
// Handles update notification and SW lifecycle

import { Workbox } from 'workbox-window';

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
    window.location.hostname === '[::1]' ||
    window.location.hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/)
);

type Config = {
  onSuccess?: (registration: ServiceWorkerRegistration) => void;
  onUpdate?: (registration: ServiceWorkerRegistration) => void;
};

export function register(config?: Config) {
  if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) {
    const swUrl = `${process.env.PUBLIC_URL}/service-worker.js`;

    if (isLocalhost) {
      // On localhost, verify SW actually exists
      checkValidServiceWorker(swUrl, config);
    } else {
      registerValidSW(swUrl, config);
    }
  }
}

function registerValidSW(swUrl: string, config?: Config) {
  const wb = new Workbox(swUrl);

  wb.addEventListener('installed', (event) => {
    if (!event.isUpdate) {
      // First install — SW is now active
      console.log('[CareerPilot SW] Content cached for offline use.');
      config?.onSuccess?.(
        wb.getSW() as unknown as ServiceWorkerRegistration
      );
    }
  });

  wb.addEventListener('waiting', () => {
    // New SW is waiting — there's an update available
    console.log('[CareerPilot SW] New content available; please refresh.');
    config?.onUpdate?.(
      wb.getSW() as unknown as ServiceWorkerRegistration
    );

    // Auto-activate update after 5 minutes, or show UI prompt
    wb.addEventListener('controlling', () => {
      window.location.reload();
    });

    // Tell the waiting SW to skip waiting
    wb.messageSkipWaiting();
  });

  wb.register().catch((err) => {
    console.error('[CareerPilot SW] Registration failed:', err);
  });
}

function checkValidServiceWorker(swUrl: string, config?: Config) {
  fetch(swUrl, { headers: { 'Service-Worker': 'script' } })
    .then((response) => {
      const contentType = response.headers.get('content-type');
      if (
        response.status === 404 ||
        (contentType != null && contentType.indexOf('javascript') === -1)
      ) {
        // No SW found — reload
        navigator.serviceWorker.ready.then((registration) => {
          registration.unregister().then(() => window.location.reload());
        });
      } else {
        registerValidSW(swUrl, config);
      }
    })
    .catch(() => {
      console.log('[CareerPilot SW] No internet connection — running in offline mode.');
    });
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => registration.unregister())
      .catch((err) => console.error(err.message));
  }
}
