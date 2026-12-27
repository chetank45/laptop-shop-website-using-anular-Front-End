// Backend base URL.
// Locally the Spring Boot API runs on port 8080. After you host the backend,
// put its public URL in PRODUCTION_API_URL (no trailing slash).
const PRODUCTION_API_URL = 'https://YOUR-BACKEND-URL.onrender.com';

const host = typeof window !== 'undefined' ? window.location.hostname : '';
const isLocal = host === 'localhost' || host === '127.0.0.1';

export const API_URL = isLocal ? 'http://localhost:8080' : PRODUCTION_API_URL;

// Demo mode: when the site is hosted but no real backend URL has been set above,
// the app shows built-in sample data (no server, no database, no cost).
// Set PRODUCTION_API_URL to your real backend and demo mode switches off by itself.
export const DEMO_MODE = !isLocal && PRODUCTION_API_URL.includes('YOUR-BACKEND-URL');
