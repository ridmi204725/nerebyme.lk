# Authentication and first-login tutorial update

## Registration
- New email/password accounts are created only after a six-digit email OTP is verified.
- OTPs expire after 10 minutes, are stored as SHA-256 hashes, allow five attempts, and can be resent after 45 seconds.
- Email addresses are normalized to lowercase. The email schema now accepts modern multi-character top-level domains.
- Full names accept Unicode letters, including Sinhala and Tamil.

## First-login tutorial
- Every account sees the in-app tutorial the first time it reaches the authenticated application.
- The tutorial can be skipped and will not be shown again for that account on that browser.
- Tutorial artwork is reused from the original NearbyMe project assets. The full Tutorial page remains available from navigation.

## Facebook and Apple
- Facebook access tokens are verified against Meta before account creation.
- Apple identity tokens are verified using Apple's published JWKS, with RS256, issuer, audience and expiry checks.
- Set the provider credentials in the backend and frontend environment files. Provider dashboards must also have the correct app domains and redirect URLs configured.

## Environment setup
1. Copy `server/.env` to `server/.env`; set MongoDB, a strong JWT secret, and email SMTP credentials.
2. Copy `client/.env.example` to `client/.env.local`; set the matching Facebook App ID, Apple Service ID/client ID, redirect URI, and API URL.
3. For Gmail, use a Google App Password with 2-Step Verification enabled; do not use the normal Gmail password.
4. Restart both servers after changing environment variables.

## Important deployment security
The uploaded archive contained live database, JWT and email credentials in `server/.env`. That file is deliberately excluded from the updated archive. Rotate the MongoDB database password, JWT secret and Gmail App Password immediately, then update deployment environment variables. Revoke any exposed provider secrets too.
