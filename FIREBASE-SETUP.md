# REDEEM STORE — Firebase integration (Phase 1)

## Included in this phase
- Firebase Web SDK initialization using the project's web configuration.
- Email/password registration and login.
- Google popup sign-in.
- Password reset email.
- Customer profile bootstrap at `users/{uid}` in Cloud Firestore.
- Actual Firebase sign-out.
- Account page name/email read from the authenticated Firebase user.

## Before publishing
1. In Firebase Console → Authentication → Sign-in method, enable **Email/Password** and **Google**.
2. In Firebase Console → Firestore Database, create the database if it does not exist.
3. Publish `firestore.rules` from this folder in Firestore → Rules.
4. In Authentication → Settings → Authorized domains, add the domain where the store is hosted (for example `redeem-store.onrender.com`) and any custom domain.
5. Upload all files together; keep `firebase-config.js` and `firebase-auth.js` beside `index.html`.

## Important
- Firebase web config is intended to be present in the browser. It is not an Admin SDK key.
- Never place a service-account JSON, private key, Telegram bot token, or Admin SDK credentials in the website files.
- Orders, product administration, wallet balances, deposits and withdrawals are NOT yet enabled for client writes. They must be implemented through trusted Cloud Functions/server-side code with strict validation. The included rules deliberately deny these writes until that phase is ready.
- This phase does not yet connect checkout buttons to Firestore or replace the sample order list. That is the next integration phase, after confirming Authentication and Firestore are enabled.
