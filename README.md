<<<<<<< HEAD
# nearbyme.lk — updated project

## Requirements
- Node.js 18 or newer
- MongoDB Atlas or local MongoDB
- Gmail App Password or another SMTP provider
- Meta Developer app for Facebook Login (optional)
- Apple Developer Service ID for Apple Sign-In (optional)

## Install and run

### Backend
```bash
cd server
cp .env .env
# Edit .env and add MONGODB_URI, JWT_SECRET, EMAIL_USER and EMAIL_PASS.
npm install
npm run dev
```

### Frontend
```bash
cd client
cp .env .env.local
# Edit .env.local and set VITE_API_BASE_URL and social provider IDs.
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Required email settings
For Gmail, enable 2-Step Verification and create a Google App Password. Put the 16-character app password in `EMAIL_PASS`. The registration endpoint sends a six-digit code to the address supplied by the user. The account is created only after the correct OTP is entered. Codes expire after 10 minutes; a resend is allowed after 45 seconds.

## Facebook Login
Set the same Facebook App ID in:
- `client/.env.local` → `VITE_FACEBOOK_APP_ID`
- `server/.env` → `FACEBOOK_APP_ID`

Set `FACEBOOK_APP_SECRET` only on the server. Configure Facebook Login in Meta Developer settings, add the website domain, and request the `email` permission. The server validates the returned access token with Meta; it does not trust a browser-supplied user ID or email.

## Apple Sign-In
Set the Apple Service ID in both:
- `client/.env.local` → `VITE_APPLE_CLIENT_ID`
- `server/.env` → `APPLE_CLIENT_ID`

Set `VITE_APPLE_REDIRECT_URI` to the exact return URL registered with Apple. Enable Sign in with Apple for the correct App ID / Service ID, register the website domain and return URL, and configure the Services ID. The server verifies Apple's JWT signature, issuer, audience and expiry using Apple's public keys.

## First-login tutorial
After the first successful login, the in-app tutorial appears automatically. It can be skipped. Completion is stored per account in that browser, and the tutorial remains accessible from the app navigation. The tutorial uses the original NearbyMe category artwork already included in the project.

## Important
The original uploaded archive included a live `server/.env` containing database, JWT and email credentials. It is intentionally not included in this updated source archive. Rotate those credentials immediately and set new values in your hosting provider's environment settings. Do not commit `.env` files.
=======
# nerebyme.lk
nerebyme.lk - Discover what.s near you
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
