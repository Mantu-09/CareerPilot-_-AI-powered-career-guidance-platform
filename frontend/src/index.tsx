import React from 'react';
import ReactDOM from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App';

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

// Hide app shell overlay after React has rendered
// requestAnimationFrame ensures paint has completed before hiding
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    const shell = document.getElementById('app-shell');
    if (shell) {
      shell.classList.add('hidden');
      // Remove from DOM after fade animation (300ms)
      setTimeout(() => shell.remove(), 350);
    }
  });
});
