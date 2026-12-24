# Server environment setup

Create this file exactly:

`server/.env`

Do NOT name it `.emv` or `.env.txt`.

Example:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
EMAIL_SERVICE=gmail
EMAIL_USER=your_sender@gmail.com
EMAIL_PASS=your_google_app_password
```

Then run from the `server` folder:

```powershell
npx nodemon server.js
```

The server now loads `server/.env` using the location of `server.js`, so it does not depend on the current working directory.
<<<<<<< HEAD

## Google sign-in
GOOGLE_CLIENT_ID=449753405119-gvvkuuti3kpufvnhultf34v4o4c4ejb0.apps.googleusercontent.com

## Facebook / Apple sign-in (server side)
# FACEBOOK_APP_ID and FACEBOOK_APP_SECRET come from developers.facebook.com (App settings -> Basic)
# APPLE_CLIENT_ID is the Apple Services ID (it must match VITE_APPLE_CLIENT_ID in client/.env.local)
=======
>>>>>>> 40bb29e81950e4c83fbee81922883337e8e90108
