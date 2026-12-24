# nearbyme.lk UI / Social Login update

## Google Sign-In

The Google OAuth Web Client ID used by the frontend and backend is:
`449753405119-gvvkuuti3kpufvnhultf34v4o4c4ejb0.apps.googleusercontent.com`

In Google Cloud Console > APIs & Services > Credentials > this OAuth 2.0 Web client, add these **Authorized JavaScript origins**:

- `http://localhost:5173`
- `https://localhost:5173`
- `http://localhost:5174`
- `https://localhost:5174`
- `https://nearbyme.lk`
- `https://www.nearbyme.lk`

The GIS popup flow does not require a redirect URI for this implementation. Ensure the deployed backend's `GOOGLE_CLIENT_ID` matches the frontend ID. Add `VITE_GOOGLE_CLIENT_ID` in the client build environment if you use a different ID.

## Facebook Login (still requires Meta credentials)

A Google Client ID is **not** a Facebook App ID. In Meta for Developers create/configure a Facebook app and set:

- Client/build environment: `VITE_FACEBOOK_APP_ID=<Meta App ID>`
- Backend environment: `FACEBOOK_APP_ID=<same Meta App ID>`
- Backend environment: `FACEBOOK_APP_SECRET=<Meta App Secret>` (server only; never put this in VITE variables or frontend files)

In Meta app settings add `nearbyme.lk` and `www.nearbyme.lk` as App Domains, enable Facebook Login, and configure the Valid OAuth Redirect URIs / allowed web origins according to the Meta dashboard for the app. Set the app live and complete any required review/permissions. Restart/rebuild the client after changing VITE variables and restart the server after backend variables change.

## Images showing blank

The client now normalizes image objects as well as string URLs and uses resilient URL fallbacks. A placeholder is shown after all candidate URLs fail. Common remaining causes are private/unshared Google Drive files, links to a webpage instead of a direct image, deleted files, remote host hotlink/CORS restrictions, or a broken `/uploads/...` path / unavailable server upload. For Drive images, make sure the file is accessible to anyone with the link. For local uploads, confirm the file exists under server uploads and that the server serves that path.

## Environment safety

Use `server/.env.example` as a template for a private server `.env`. Never commit or distribute server `.env`, database credentials, SMTP passwords, Facebook App Secret, or JWT secrets.


---
## Facebook / Apple sign-in - troubleshooting (updated)

The website shows the exact reason when a sign-in fails. What each message means:

| Message (code) | Fix |
|---|---|
| "Facebook Login is not configured ... VITE_FACEBOOK_APP_ID" | Put your Meta **App ID** in `client/.env.local` (`VITE_FACEBOOK_APP_ID=`) and restart `npm run dev`. |
| `SERVER_NOT_CONFIGURED` | Put `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET` in `server/.env`, restart the server. |
| `APP_ID_MISMATCH` | The App ID in `client/.env.local` and in `server/.env` must be the SAME number. |
| `APP_CREDENTIALS_REJECTED` | The App Secret in `server/.env` is wrong - copy it again from Meta -> App settings -> Basic. |
| `EMAIL_REQUIRED` | The person did not share their email. The site asks Facebook again automatically ("rerequest"). |
| "JSSDK unvalid domain" / "URL blocked" (Meta pop-up) | Meta app -> Facebook Login -> Settings: add your site URL (e.g. `https://localhost:5173/`, `https://nearbyme.lk/`) under *Valid OAuth Redirect URIs* and add the domain under App settings -> Basic -> *App domains*. |
| App works only for you | The Meta app is in **Development mode**. Add testers, or switch the app to **Live** (needs a Privacy Policy URL). |

Important: the Facebook SDK must use a Graph API version that still exists. Meta retires versions after ~2 years
(v19.0 stopped in May 2026). The site now uses **v25.0** (`FB_VERSION` in `client/src/utils/socialAuth.js`,
`FACEBOOK_GRAPH_VERSION` in `server/.env` if you ever need to change the server side).

**Apple Sign-In** can NOT run on `localhost` (Apple blocks it). It works only on your real https domain:
1. Apple Developer -> Identifiers -> *Services ID* (e.g. `lk.nearbyme.web`) -> *Sign in with Apple -> Configure*.
2. Add the Domain (`nearbyme.lk`) and the Return URL (`https://nearbyme.lk/login`), verify the domain file Apple gives you.
3. `client/.env.local` (or the GitHub/host build variables): `VITE_APPLE_CLIENT_ID=lk.nearbyme.web`, `VITE_APPLE_REDIRECT_URI=https://nearbyme.lk/login`.
4. `server/.env`: `APPLE_CLIENT_ID=lk.nearbyme.web` (same Services ID).
To test before launch use an https tunnel (ngrok / cloudflared) and register that tunnel domain in the Services ID.

## Contact details, social accounts, company link

Edit ONE file: `client/src/utils/siteConfig.js` (or set the `VITE_CONTACT_PHONE`, `VITE_CONTACT_WHATSAPP`,
`VITE_FACEBOOK_PAGE_URL`, `VITE_INSTAGRAM_URL`, `VITE_TIKTOK_URL`, `VITE_YOUTUBE_URL`, `VITE_COMPANY_URL`,
`VITE_FOUNDED_YEAR` ... variables). The footer, FAQ "Contact Support" (email + WhatsApp buttons) and the About page
update automatically. Items that are left empty are simply hidden.
