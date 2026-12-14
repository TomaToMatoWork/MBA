# Turning on cloud accounts (Firebase) — about 5 minutes, free

Without this the game still works with local accounts and friend codes. With it you get
email sign-in, cloud saves (profile + custom fighters), friends by Player ID, friend requests,
live challenges that connect automatically, and online/offline status.

1. Go to https://console.firebase.google.com and click **Add project** (any name, Analytics off is fine).
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save.**
3. **Authentication → Settings → Authorized domains → Add domain:** `tomatotowork.github.io`
   (for an APK also add `localhost`).
4. **Build → Firestore Database → Create database** (production mode, any region).
5. In Firestore open the **Rules** tab, delete what is there, paste the whole contents of
   `firestore.rules` from this folder, and press **Publish**.
6. **Project settings (gear) → Your apps → Web (</>) → Register app.** Copy the `firebaseConfig` values.
7. Open `firebase-config.js`, replace `window.MBA_FIREBASE = null;` with
   `window.MBA_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };`
8. Upload `firebase-config.js` to GitHub next to `index.html`. Hard-refresh the page.

Notes
- The apiKey in this file is not a secret. Your data is protected by the Firestore rules in step 5.
- Player cards (name, picture, record, favourite fighters) are readable by any signed-in player so friends can find each other.
  Saves are private to the owner.
- Free plan limits (50k reads / 20k writes per day) are plenty for a small group of friends.
