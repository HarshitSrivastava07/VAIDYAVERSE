# VaidyaVerse — Developer Setup Guide

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Flutter | 3.19+ | [flutter.dev](https://flutter.dev) |
| Node.js | 20 LTS | [nodejs.org](https://nodejs.org) |
| Firebase CLI | Latest | `npm i -g firebase-tools` |
| Java (Android) | 17 | Android Studio bundled JDK |

---

## Step 1: Firebase Project Setup

```bash
# Login
firebase login

# Initialize (in project root)
firebase use --add  # Select your Firebase project ID

# Deploy Firestore rules and Storage rules
firebase deploy --only firestore:rules,storage:rules
```

### Firebase Console Setup:
1. Enable Firebase Auth providers:
   - ✅ Phone (OTP)
   - ✅ Email/Password
   - ✅ Google Sign-In

2. Enable Cloud Firestore (Native mode)

3. Enable Firebase Storage

4. Enable Firebase Messaging (FCM)

5. Enable Firebase Analytics

---

## Step 2: Cloud Functions

```bash
cd backend/functions
npm install
npm run build

# Test locally with emulator
firebase emulators:start

# Deploy
firebase deploy --only functions
```

### First-time Admin Seed:
```typescript
// Run ONCE via Admin SDK script to create Super Admin
// Replace with actual admin details
const admin = require('firebase-admin');
admin.initializeApp();

// Create admin user
const userRecord = await admin.auth().createUser({
  email: 'admin@yourdomain.com',
  password: '<strong-20-char-password>',
  emailVerified: true,
});

// Set admin custom claim
await admin.auth().setCustomUserClaims(userRecord.uid, {
  role: 'admin',
  verified: true,
});

// Generate TOTP secret for admin
const speakeasy = require('speakeasy');
const secret = speakeasy.generateSecret({ name: 'VaidyaVerse Admin', issuer: 'VaidyaVerse' });

// Store in Firestore adminConfig collection (encrypted at rest by Google)
await admin.firestore().doc(`adminConfig/${userRecord.uid}`).set({
  totpSecret: secret.base32,
});

console.log('TOTP QR Code URL:', secret.otpauth_url);
// Scan this QR code with Google Authenticator
```

---

## Step 3: Admin Dashboard

```bash
cd apps/admin
npm install

# Create .env.local
cat > .env.local << 'EOF'
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
JWT_SECRET=<64-char-random-string-use-openssl-rand-base64-48>
ADMIN_EMAIL=admin@yourdomain.com
EOF

npm run dev
# Opens at http://localhost:3000
```

---

## Step 4: Flutter Mobile App

```bash
cd apps/mobile

# Add google-services.json (download from Firebase Console > Android App)
# Place at: android/app/google-services.json

# Configure package name in:
# android/app/build.gradle -> applicationId "in.vaidyaverse.app"
# android/app/src/main/kotlin/.../MainActivity.kt -> package in.vaidyaverse.app

# Install dependencies
flutter pub get

# Generate code (Riverpod, Freezed, JSON serializable)
flutter pub run build_runner build --delete-conflicting-outputs

# Run in debug mode (with emulator or device)
flutter run

# Build release APK
flutter build apk --release

# Build release AAB (for Google Play)
flutter build appbundle --release
```

### Required Firebase Options:
```bash
# Install FlutterFire CLI
dart pub global activate flutterfire_cli

# Configure (generates lib/firebase_options.dart)
flutterfire configure
```

---

## Step 5: Web App

```bash
cd apps/web

# Create .env
cat > .env << 'EOF'
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
EOF

npm install
npm run dev
# Opens at http://localhost:5173
```

---

## Step 6: Google Play Billing Setup

1. In Google Play Console:
   - Create subscriptions: `premium_student_monthly` (₹49), `premium_student_yearly` (₹499)
   - Create one-time products: `boost_1d`, `boost_5d`, `boost_7d`, `boost_15d`

2. Enable the **Android Publisher API** in Google Cloud Console

3. Create a **Service Account** with Android Publisher role

4. Add service account credentials to Cloud Functions environment:
   ```bash
   firebase functions:config:set googleplay.service_account_email="sa@project.iam.gserviceaccount.com"
   firebase functions:config:set googleplay.private_key="-----BEGIN PRIVATE KEY-----..."
   ```

5. Configure Real-time Developer Notifications (Pub/Sub) in Google Play Console:
   - Topic: `projects/YOUR_PROJECT_ID/topics/google-play-billing`

---

## Environment Variables Summary

### Cloud Functions (via Firebase Config):
```
PACKAGE_NAME = in.vaidyaverse.app
ADMIN_USER_ID = <uid from Step 2>
GOOGLE_PLAY_SERVICE_ACCOUNT_EMAIL = ...
GOOGLE_PLAY_PRIVATE_KEY = ...
```

### Admin Dashboard (.env.local):
```
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
JWT_SECRET  (64-char random: openssl rand -base64 48)
ADMIN_EMAIL
```

### Web App (.env):
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

---

## Security Checklist Before Launch

- [ ] Firestore rules deployed and tested
- [ ] Storage rules deployed and tested
- [ ] Admin TOTP configured and working
- [ ] Admin session cookie is HTTP-only + Secure in production
- [ ] FLAG_SECURE enabled in Android app (screenshots blocked)
- [ ] Google Play billing server-side verification working
- [ ] Emergency Lock Mode tested
- [ ] All required consent checkboxes implemented in UI
- [ ] Health disclaimers present everywhere required
- [ ] Doctor quality score function deployed
- [ ] Daily streak reminder function deployed
- [ ] Audit logs immutable (verify Firestore rules block writes)

---

## Monorepo Structure Summary

```
vaidyaverse/
├── apps/
│   ├── mobile/          # Flutter Android app
│   │   ├── lib/
│   │   │   ├── core/   (theme, router, security, DI, localization)
│   │   │   └── features/ (auth, home, quiz, posts, messaging, profile, premium, safety)
│   │   └── android/
│   ├── web/             # React/Vite landing page
│   └── admin/           # Next.js Super Admin dashboard
│       ├── app/
│       │   ├── page.tsx (login)
│       │   ├── dashboard/
│       │   └── api/admin/ (auth, verifications, reports, etc.)
│       └── components/
├── backend/
│   └── functions/       # Firebase Cloud Functions (TypeScript)
│       └── src/
│           ├── auth/    users/  posts/  comments/  follows/
│           ├── quiz/    payments/  boosts/  messages/
│           ├── reports/ notifications/  admin/  analytics/
│           └── deletion/ moderation/ shared/
├── docs/               # 13 specification documents
├── firestore.rules
├── storage.rules
└── firebase.json
```
