import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';
import { register as registerSW } from './serviceWorkerRegistration';

const container = document.getElementById('root') as HTMLElement;

const appElement = (
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);

// Hydrate server-prerendered DOM if present to prevent layout shift and full remount
if (container && container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, appElement);
} else if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(appElement);
}

// Register service worker for PWA offline support
// Only activates in production builds
registerSW({
  onSuccess: () => console.log('[CareerPilot] App ready for offline use.'),
  onUpdate: () => console.log('[CareerPilot] New version available — reloading.'),
});
