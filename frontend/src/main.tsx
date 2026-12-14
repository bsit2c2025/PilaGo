import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

if (import.meta.env.PROD) {
  import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations()
    .then((registrations) => registrations
      .filter((registration) => registration.active?.scriptURL.includes('/dev-sw.js'))
      .forEach((registration) => registration.unregister()))
    .catch(() => {});
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Could not find the root element.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
