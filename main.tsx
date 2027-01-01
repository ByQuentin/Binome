import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './style.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  let refreshing = false;
  let registration: ServiceWorkerRegistration | undefined;

  const checkForWorkerUpdate = () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      void registration?.update().catch((error) =>
        console.warn('BINÔME — vérification de mise à jour impossible :', error)
      );
    }
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' })
      .then((currentRegistration) => {
        registration = currentRegistration;
        checkForWorkerUpdate();
        window.setInterval(checkForWorkerUpdate, 60000);
        window.addEventListener('focus', checkForWorkerUpdate);
        window.addEventListener('online', checkForWorkerUpdate);
        document.addEventListener('visibilitychange', checkForWorkerUpdate);
      })
      .catch((error) => console.error('BINÔME — échec du service worker :', error));
  });
}
