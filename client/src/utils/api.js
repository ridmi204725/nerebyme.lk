/**
 * Central API base URL resolver.
 *
<<<<<<< HEAD
 * - In LOCAL dev  → uses window.location.hostname:5001  (your local Express server)
 * - In PRODUCTION → requires VITE_API_BASE_URL when the frontend is hosted separately
 *   (for example GitHub Pages + Render/Railway/VPS).
 *
 * Set VITE_API_BASE_URL in your Vercel project environment variables to override
 * everything, e.g. if the backend is on a separate Railway/Render deployment.
 */

const getApiBaseUrl = () => {
  // 1. Explicit env var always wins (set this in Vercel project settings if backend
  //    is on a separate host like Railway or Render)
=======
 * Local development:
 *   http://localhost:5001
 *
 * Production:
 *   https://api.nearbyme.lk
 */

const getApiBaseUrl = () => {
  // Explicit environment variable takes priority
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

<<<<<<< HEAD
  // 2. Local development — backend runs on port 5001
=======
  // Local development
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
  if (import.meta.env.DEV) {
    return `${window.location.protocol}//${window.location.hostname}:5001`;
  }

<<<<<<< HEAD
  // 3. Production with a separately hosted backend.
  // Keep this empty only if the frontend and backend are intentionally served
  // from the same origin through a reverse proxy.
  return '';
=======
  // Production
  return 'https://api.nearbyme.lk';
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
};

export const API_BASE_URL = getApiBaseUrl();
