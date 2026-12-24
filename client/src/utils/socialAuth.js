// Shared Google / Facebook / Apple sign-in helpers used by the Login and Register pages.
// Every provider token is verified by OUR SERVER (it talks to Google / Meta / Apple); the browser
// only forwards the token and stores the session we get back.
import { API_BASE_URL } from './api';

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '449753405119-gvvkuuti3kpufvnhultf34v4o4c4ejb0.apps.googleusercontent.com';

let googleSdkPromise = null;
export const ensureGoogleSdk = () => {
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (googleSdkPromise) return googleSdkPromise;
  googleSdkPromise = new Promise((resolve, reject) => {
    let script = document.getElementById('google-gsi-script');
    if (!script) {
      script = document.createElement('script');
      script.id = 'google-gsi-script'; script.src = 'https://accounts.google.com/gsi/client';
      script.async = true; script.defer = true; document.head.appendChild(script);
    }
    const check = () => window.google?.accounts?.oauth2 ? resolve() : reject(new Error('Google Identity Services loaded but its OAuth API is unavailable.'));
    script.addEventListener('load', check, { once: true });
    script.addEventListener('error', () => reject(new Error('Google Sign-In SDK could not load. Check your connection or content blockers.')), { once: true });
    if (window.google?.accounts?.oauth2) resolve();
    setTimeout(() => reject(new Error('Google Sign-In SDK timed out. Refresh the page and try again.')), 15000);
  }).catch((e) => { googleSdkPromise = null; throw e; });
  return googleSdkPromise;
};

const postJson = async (path, body) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  let data = {};
  try { data = await res.json(); } catch (e) { /* empty body */ }
  if (!res.ok || !data.token) {
    const err = new Error(data.message || data.error || 'Sign-in failed. Please try again.');
    err.code = data.code;
    throw err;
  }
  return data;
};

// Stores the session returned by the server (same keys the rest of the app already uses)
export const saveSession = (data) => {
  const user = data.user || {};
  localStorage.setItem('token', data.token);
  localStorage.setItem('userRole', user.role || 'user');
  localStorage.setItem('userEmail', user.email || '');
  localStorage.setItem('registeredUser', user.fullName || user.email || 'User');
  const key = `userPoints_${user.email}`;
  if (user.email && localStorage.getItem(key) === null) localStorage.setItem(key, '0');
  return user;
};

// ── Google ────────────────────────────────────────────────────────────────────
// Opens the normal Google account pop-up (OAuth token client). This does NOT use the browser's
// FedCM / One Tap prompt, so Chrome can not block it. `loginHint` pre-selects a saved account.
// It must be called straight from a click handler so the pop-up is not blocked.
const requestGoogleAccessToken = (loginHint) => new Promise((resolve, reject) => {
  if (!window.google?.accounts?.oauth2) {
    reject(new Error('Google Sign-In is still initializing. Please wait a moment, then click Google again.'));
    return;
  }
  const client = window.google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: 'openid email profile',
    hint: loginHint || undefined,
    prompt: loginHint ? '' : 'select_account',
    callback: (resp) => {
      if (resp?.access_token) resolve(resp.access_token);
      else reject(new Error('Google sign-in failed. Please try again.'));
    },
    error_callback: (err) => reject(new Error(err?.type === 'popup_closed' ? 'Google sign-in was cancelled.' : 'Google sign-in failed. Allow pop-ups for this site and try again.'))
  });
  client.requestAccessToken();
});

// The SERVER verifies the token with Google and returns our own session token.
export const googleSignIn = async (loginHint) => {
  const accessToken = await requestGoogleAccessToken(loginHint);
  return postJson('/api/auth/google-login', { accessToken });
};

// ── Facebook ──────────────────────────────────────────────────────────────────
// NOTE: Meta retires old Graph API versions (v19.0 stopped working in May 2026). v25.0 is supported until 2028.
const FB_VERSION = 'v25.0';
// App ID typed in .env.local: tolerate stray spaces / quotes
const fbAppId = () => String(import.meta.env.VITE_FACEBOOK_APP_ID || '').trim().replace(/^["']|["']$/g, '');

// FB.init must have run BEFORE FB.login. Calling it from one place makes that impossible to miss.
const initFb = () => {
  if (window.__nbFbInit) return;
  window.FB.init({ appId: fbAppId(), cookie: true, xfbml: false, version: FB_VERSION });
  window.__nbFbInit = true;
};

let fbPromise = null;
export const ensureFacebookSdk = () => {
  const appId = fbAppId();
  if (!appId) return Promise.reject(new Error('Facebook Login is not configured: add VITE_FACEBOOK_APP_ID=<your Meta App ID> to client/.env.local and restart the dev server.'));
  if (!/^\d{8,20}$/.test(appId)) return Promise.reject(new Error('VITE_FACEBOOK_APP_ID must be the numeric App ID from Meta (App settings -> Basic), without quotes or spaces.'));
  if (window.FB && window.__nbFbInit) return Promise.resolve();
  if (fbPromise) return fbPromise;

  fbPromise = new Promise((resolve, reject) => {
    let poll = null;
    const finish = () => {
      try {
        initFb();
        clearInterval(poll);
        clearTimeout(timer);
        resolve();
      } catch (e) { clearInterval(poll); clearTimeout(timer); reject(e); }
    };
    const timer = setTimeout(() => {
      clearInterval(poll);
      reject(new Error('Facebook SDK load timed out. Check your internet connection or disable the ad blocker.'));
    }, 15000);

    // 1) the SDK calls fbAsyncInit when it is ready ...
    window.fbAsyncInit = finish;
    // 2) ... and as a safety net we also watch for window.FB (covers an already loaded script)
    poll = setInterval(() => { if (window.FB) finish(); }, 100);

    if (!document.getElementById('facebook-jssdk') && !window.FB) {
      const script = document.createElement('script');
      script.id = 'facebook-jssdk';
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.async = true;
      script.onerror = () => { clearInterval(poll); clearTimeout(timer); reject(new Error('Facebook SDK could not be loaded. Disable the ad blocker and check your connection.')); };
      document.body.appendChild(script);
    }
  }).catch((e) => { fbPromise = null; throw e; });
  return fbPromise;
};

const fbLogin = (options) => new Promise((resolve, reject) => {
  initFb(); // guarantees FB.init ran before FB.login
  window.FB.login((response) => {
    if (response?.authResponse?.accessToken) resolve(response.authResponse.accessToken);
    else reject(new Error('Facebook login was cancelled or not authorized.'));
  }, options);
});

export const facebookSignIn = async () => {
  if (window.location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    throw new Error('Facebook Login only works on https pages.');
  }
  await ensureFacebookSdk();
  let accessToken = await fbLogin({ scope: 'public_profile,email', return_scopes: true });
  try {
    return await postJson('/api/auth/facebook-login', { accessToken });
  } catch (err) {
    // The person unticked "Email" earlier -> Facebook only asks again when it is explicitly re-requested
    if (err.code === 'EMAIL_REQUIRED') {
      accessToken = await fbLogin({ scope: 'public_profile,email', auth_type: 'rerequest', return_scopes: true });
      return postJson('/api/auth/facebook-login', { accessToken });
    }
    throw err;
  }
};

// ── Apple ─────────────────────────────────────────────────────────────────────
let applePromise = null;
export const ensureAppleSdk = () => {
  if (window.AppleID) return Promise.resolve();
  if (applePromise) return applePromise;
  applePromise = new Promise((resolve, reject) => {
    let script = document.getElementById('appleid-auth-script');
    if (!script) {
      script = document.createElement('script');
      script.id = 'appleid-auth-script';
      script.src = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener('load', () => (window.AppleID ? resolve() : reject(new Error('Apple Sign-In SDK failed to initialize.'))), { once: true });
    script.addEventListener('error', () => reject(new Error('Apple Sign-In SDK could not be loaded.')), { once: true });
    setTimeout(() => (window.AppleID ? resolve() : reject(new Error('Apple Sign-In SDK load timed out.'))), 15000);
  }).catch((e) => { applePromise = null; throw e; });
  return applePromise;
};

export const appleSignIn = async () => {
  const clientId = import.meta.env.VITE_APPLE_CLIENT_ID;
  const redirectURI = import.meta.env.VITE_APPLE_REDIRECT_URI || `${window.location.origin}/login`;
  if (!clientId) throw new Error('Apple Sign-In is not configured. Add VITE_APPLE_CLIENT_ID and VITE_APPLE_REDIRECT_URI to the client .env.local file.');
  const host = window.location.hostname;
  if (window.location.protocol !== 'https:' || ['localhost', '127.0.0.1'].includes(host) || /^(192\.168\.|10\.)/.test(host)) {
    throw new Error('Apple Sign-In works only on your real https domain (for example https://nearbyme.lk). Apple blocks localhost - test it on the live site or through an https tunnel such as ngrok.');
  }
  await ensureAppleSdk();
  window.AppleID.auth.init({ clientId, scope: 'name email', redirectURI, state: Math.random().toString(36).slice(2), usePopup: true });
  let response;
  try {
    response = await window.AppleID.auth.signIn();
  } catch (e) {
    if (e?.error === 'popup_closed_by_user' || e?.error === 'user_cancelled_authorize') throw new Error('Apple sign-in was cancelled.');
    throw new Error('Apple Sign-In was refused. In your Apple Developer account the Services ID must list this exact domain and Return URL (' + redirectURI + ') under "Sign in with Apple -> Configure".');
  }
  const idToken = response?.authorization?.id_token;
  if (!idToken) throw new Error('Apple did not return an identity token.');
  return postJson('/api/auth/apple-login', { identityToken: idToken, authorizationCode: response.authorization.code, user: response.user || null });
};
