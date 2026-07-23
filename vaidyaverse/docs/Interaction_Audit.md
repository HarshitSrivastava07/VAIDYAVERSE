# VaidyaVerse Interaction Audit

Date: 2026-07-03

## Working and persisted

| Surface | Controls | Data source |
|---|---|---|
| Admin login | Local development login, production Firebase/TOTP path, logout | HTTP-only session cookie |
| Admin navigation | Every sidebar section | Next.js routes |
| Admin dashboard | Counts and recent activity | Local persisted store in development; Firestore in production |
| Admin workspaces | Refresh and every visible moderation action | Protected admin APIs with audit logs |
| Mobile Home | Refresh, open post | Mobile API |
| Mobile post detail | Open doctor, report post | Mobile API shared with admin Reports queue |
| Mobile phone OTP | Send, resend, verify | Firebase Auth when configured on Android/web |
| Mobile Google login | Login and signup | Firebase Auth when configured on Android/web |
| Settings | Theme and language | Riverpod application preferences |

## Not working as real product features

| Severity | Surface | Control or behavior | Current problem | Required implementation |
|---|---|---|---|---|
| Critical | Login | Email/password continue | Navigates without calling Firebase Auth | Firebase email sign-in and validation |
| Critical | Signup | Phone OTP and email/password options | Navigate to role selection without account creation | Real signup flows |
| Critical | Student verification | Upload proof and Submit for Review | Upload only toggles a boolean; submit only navigates | File picker, private Storage upload, server submission |
| Critical | Doctor verification | Council proof, profile photo, Submit for Review | Upload only toggles booleans; submit only navigates | File picker, private Storage upload, server submission |
| Critical | Doctor post upload | Submit case post | Shows a success snackbar without persisting a post | Authenticated post API, five privacy checks, media upload |
| Critical | Premium | Continue to upgrade | Empty callback | Google Play Billing plus server token verification |
| High | Messaging | Chat list and messages | Uses predefined doctors/messages | API-backed chat list and messages |
| High | Messaging | Send message | Empty callback | Premium/follow authorization and message API |
| High | Public doctor profile | Follow | Empty callback | Follow API and verification gating |
| High | Public doctor profile | Profile and featured posts | Uses predefined doctor details and post IDs | API-backed doctor profile and posts |
| High | Doctor profile | Analytics and boost rows | Empty callbacks and predefined metrics | Analytics and boost APIs/screens |
| High | Student profile | Identity and metrics | Predefined name, saved count, follows, and streak | API-backed current-user profile |
| High | Doctor profile | Identity and metrics | Predefined doctor, follower, post, chat, and boost data | API-backed current-user profile |
| High | Safety Center | Report/block/support/export/deletion/guidelines rows | Only show placeholder snackbars | Dedicated persisted workflows and routes |
| Medium | Safety Center | Privacy switches | Change only in memory | Persist user privacy settings |
| High | Quiz | Questions, streak, history, results | Entire flow uses predefined local questions and scores | Daily quiz API, session persistence, reset and streak logic |
| High | Search | Search and filters | Search list is intentionally empty after sample data removal | Firestore/API search |
| High | Explore | Featured cases and doctors | Lists are intentionally empty after sample data removal | Firestore/API discovery queries |
| Medium | Limited web app | Google Play links | Will fail until the Android listing is published | Replace or disable until store release |

## Release blockers

1. Firebase Android configuration is missing: `android/app/google-services.json`.
2. `firebase_options.dart` still contains replacement values.
3. Firebase Auth providers and Android SHA fingerprints are not configured.
4. Production admin service-account environment variables are not configured.
5. Google Play products and backend purchase verification are not configured.
6. Cloud Storage and backend functions are not deployed.

No feature in the second table should be marked complete in the testing checklist until its real data path and failure states are tested.
