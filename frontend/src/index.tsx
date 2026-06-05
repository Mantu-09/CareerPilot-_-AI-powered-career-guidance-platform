import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';
import { register as registerSW } from './serviceWorkerRegistration';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);

// Register service worker for PWA offline support
// Only activates in production builds
registerSW({
  onSuccess: () => console.log('[CareerPilot] App ready for offline use.'),
  onUpdate: () => console.log('[CareerPilot] New version available — reloading.'),
});

