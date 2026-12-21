import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { auth } from './lib/firebaseClient';

// Attach the signed-in admin's Firebase ID token to admin API calls.
const originalFetch = window.fetch.bind(window);
window.fetch = async (input: any, init: any = {}) => {
  const url = typeof input === 'string' ? input : input?.url || '';
  if (url.includes('/api/admin') && auth.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      const headers = new Headers(init.headers || (typeof input !== 'string' ? input.headers : undefined));
      headers.set('Authorization', `Bearer ${token}`);
      init = { ...init, headers };
    } catch { /* server will return 401 */ }
  }
  return originalFetch(input, init);
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
