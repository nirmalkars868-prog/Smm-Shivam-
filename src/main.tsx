import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { auth } from './lib/firebaseClient';

// Attach the signed-in admin's Firebase ID token to admin API calls.
// Wait for Firebase to restore the persisted session first — on page reload
// auth.currentUser is null until authStateReady() resolves, which previously
// sent admin requests with no token ("Admin login required").
const originalFetch = window.fetch.bind(window);
window.fetch = async (input: any, init: any = {}) => {
  const url = typeof input === 'string' ? input : input?.url || '';
  if (!url.includes('/api/admin')) return originalFetch(input, init);
  const sendWithToken = async (forceRefresh: boolean) => {
    await auth.authStateReady();
    if (!auth.currentUser) return originalFetch(input, init);
    const token = await auth.currentUser.getIdToken(forceRefresh);
    const headers = new Headers(init.headers || (typeof input !== 'string' ? input.headers : undefined));
    headers.set('Authorization', `Bearer ${token}`);
    return originalFetch(input, { ...init, headers });
  };
  try {
    const res = await sendWithToken(false);
    // Stale token (e.g. session restored after long idle): refresh once and retry.
    if (res.status === 401 && auth.currentUser) return sendWithToken(true);
    return res;
  } catch {
    return originalFetch(input, init);
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
