# Software Requirements Specification (SRS)
# VaidyaVerse — Futuristic Ayurveda Education & Professional Networking Platform

**Version:** 1.0  
**Date:** 2026-06-29  
**Status:** Approved for Development  

---

## 1. Introduction

### 1.1 Purpose
This document specifies the complete functional and non-functional requirements for VaidyaVerse Full MVP (Phase 1 + Phase 2). It serves as the primary reference for design, development, testing, and deployment teams.

### 1.2 Product Overview
VaidyaVerse is a futuristic, privacy-first, security-first Ayurveda education and professional networking platform. It connects verified Ayurveda doctors who upload structured clinical case posts with verified Ayurveda students who learn through posts, comments, quizzes, streaks, and premium direct messaging.

### 1.3 Scope
**In scope (Full MVP):**
- Android mobile application (Flutter)
- Limited web application (React/Vite)
- Secure web admin dashboard (Next.js)
- Firebase backend (Auth, Firestore, Storage, Cloud Functions, FCM)
- Google Play Billing integration
- Full bilingual support (English + Hindi)

**Out of scope (Phase 3):**
- Learning Library
- Doctor earning system
- Live sessions
- Certificates
- College partnerships
- Advanced AI-powered recommendation algorithm
- AI-assisted quiz generation
- iOS/App Store

### 1.4 Definitions and Acronyms
| Term | Definition |
|------|-----------|
| BAMS | Bachelor of Ayurvedic Medicine and Surgery |
| MD Ay | Doctor of Medicine in Ayurveda |
| FCM | Firebase Cloud Messaging |
| 2FA/MFA | Two-Factor / Multi-Factor Authentication |
| TOTP | Time-based One-Time Password |
| JWT | JSON Web Token |
| SRS | Software Requirements Specification |
| MVP | Minimum Viable Product |
| DPDP | Digital Personal Data Protection (India) |
| FLAG_SECURE | Android flag to prevent screenshots/screen recording |

### 1.5 Health Disclaimer (Mandatory)
> **"This app is for Ayurveda education and case discussion only. It is not a replacement for personal medical consultation, diagnosis, prescription, or emergency care."**

This disclaimer MUST appear:
- During student and doctor signup
- On all post pages
- Before entering chat/messaging
- During premium purchase
- In Terms and Conditions
- In Safety Center

---

## 2. Overall Description

### 2.1 Product Perspective
VaidyaVerse is a standalone platform with no dependency on external medical systems. It is not a telemedicine app, a diagnostic tool, or a prescription platform. It is strictly an educational case-sharing and learning network.

### 2.2 Product Functions (Summary)
1. User authentication (phone OTP, email/password, Google Sign-In)
2. Two-tier manual verification (students and doctors by Super Admin)
3. Doctor post upload using a fixed structured case template
4. Instagram-style feed (Home + Explore)
5. Follow system (students follow doctors)
6. Comment system (public Q&A on posts)
7. Saved posts (in-app only, no download)
8. Daily quiz system with year-wise questions (student selects year)
9. Streak system with milestone rewards
10. Premium subscriptions via Google Play Billing
11. Premium direct messaging (student ↔ followed doctor)
12. Post boost system with admin approval workflow
13. Reports and auto-moderation (5-report auto-hide)
14. Doctor analytics (basic free, advanced premium)
15. Secure admin dashboard with Emergency Lock Mode
16. Audit logs (immutable)
17. Data deletion (account delete + full data deletion request)
18. Safety Center
19. Push notifications (FCM)
20. Full bilingual UI (English + Hindi)

### 2.3 User Classes and Characteristics
| User Class | Description | Access Level |
|-----------|-------------|--------------|
| Unverified Student | Signed up, verification pending | Browse only |
| Verified Student (Free) | Verified, no premium | Full learning features |
| Verified Student (Premium) | Verified + active premium | Full features + messaging |
| Unverified Doctor | Signed up, verification pending | Browse only |
| Verified Doctor (Free) | Verified, no premium | Post (5/week, 30s video) |
| Verified Doctor (Premium) | Verified + active premium | Unlimited posts, 2min video, D2D messaging |
| Super Admin | Platform owner, one account | Full platform control |

### 2.4 Operating Environment
- **Mobile:** Android 8.0+ (API 26+)
- **Web:** Modern browsers (Chrome, Firefox, Safari, Edge) — limited functionality
- **Admin:** Modern browsers (Chrome recommended) — HTTPS only
- **Backend:** Firebase (Blaze plan recommended for production)

### 2.5 Design and Implementation Constraints
- Only one Super Admin account (no public admin registration)
- All payment processing through Google Play Billing (Android only at launch)
- Web app: no payments, no full messaging, no upload
- Patient identity protection is a hard constraint (cannot be bypassed)
- Hindi + English UI required from day one

---

## 3. Functional Requirements

### 3.1 Authentication (FR-AUTH)

**FR-AUTH-001:** System shall support signup via phone number OTP.  
**FR-AUTH-002:** System shall support signup via email and password.  
**FR-AUTH-003:** System shall support signup via Google OAuth.  
**FR-AUTH-004:** System shall require role selection (Student / Doctor) at signup.  
**FR-AUTH-005:** System shall display health disclaimer during signup.  
**FR-AUTH-006:** System shall enforce password minimum 8 characters with complexity rules.  
**FR-AUTH-007:** System shall send OTP within 60 seconds and expire it after 5 minutes.  
**FR-AUTH-008:** System shall limit OTP attempts to 3 per session before blocking.  
**FR-AUTH-009:** System shall support account recovery via registered email or phone.  
**FR-AUTH-010:** Super Admin account shall be seeded manually (no public signup).  
**FR-AUTH-011:** Super Admin shall have a backup recovery email/phone configured at setup.  
**FR-AUTH-012:** All passwords shall be stored using Firebase Auth (never plain text).  

### 3.2 Student Verification (FR-STUD)

**FR-STUD-001:** Unverified students can browse and scroll but cannot interact.  
**FR-STUD-002:** Student verification requires: full name, phone/email, course, college, year/semester, student ID proof upload, preferred language, subject/year selection, interest areas.  
**FR-STUD-003:** Student ID proof shall be uploaded as an image or PDF.  
**FR-STUD-004:** Verification documents shall be stored in Firebase Storage with private signed URLs (admin-only access).  
**FR-STUD-005:** Super Admin manually reviews and approves/rejects student verification.  
**FR-STUD-006:** Student receives push notification on approval or rejection.  
**FR-STUD-007:** Rejection must include an admin-provided reason sent to the student.  
**FR-STUD-008:** Allowed student types: BAMS, MD Ayurveda, Ayurveda interns, diploma/certificate learners, general Ayurveda learners.  

### 3.3 Doctor Verification (FR-DOC)

**FR-DOC-001:** Unverified doctors can browse but cannot post, comment, or message.  
**FR-DOC-002:** Doctor verification requires: full name, phone/email, qualification, registration number, medical council/board proof upload, government ID (if required), profile photo, specialization, years of experience, clinic/hospital details (optional).  
**FR-DOC-003:** Doctor verification is strictly manual — Super Admin reviews all documents.  
**FR-DOC-004:** Only legally practicing Ayurveda doctors with valid proof can be approved.  
**FR-DOC-005:** Approved doctors receive a "Verified Doctor" badge displayed on their profile and posts.  
**FR-DOC-006:** Doctor receives push notification on approval or rejection with reason.  

### 3.4 Home Feed (FR-HOME)

**FR-HOME-001:** Home feed shows posts from followed doctors in reverse chronological order.  
**FR-HOME-002:** Home feed includes boosted posts from any verified doctor.  
**FR-HOME-003:** Home feed shows daily quiz reminder card.  
**FR-HOME-004:** Home feed shows current streak status widget.  
**FR-HOME-005:** Home feed shows suggested doctors (not followed yet).  
**FR-HOME-006:** Home feed shows doctor reply notifications inline.  
**FR-HOME-007:** Unverified users shall see a limited explore preview only.  

### 3.5 Explore Feed (FR-EXPL)

**FR-EXPL-001:** Explore feed shows posts from all verified doctors.  
**FR-EXPL-002:** Explore includes trending, latest, category-wise, boosted, recommended sections.  
**FR-EXPL-003:** Boosted posts appear in both Home and Explore to all users.  
**FR-EXPL-004:** Boosted posts use a soft "Recommended" label (not "Sponsored").  
**FR-EXPL-005:** Popular doctors section shown in Explore.  

### 3.6 Search (FR-SRCH)

**FR-SRCH-001:** Search allows querying by: doctor name, disease, topic, category, specialization, tags.  
**FR-SRCH-002:** Search results show verified doctors section and posts section.  
**FR-SRCH-003:** Popular doctors and trending topics are suggested when search field is empty.  

### 3.7 Follow System (FR-FOLL)

**FR-FOLL-001:** Only verified students can follow doctors.  
**FR-FOLL-002:** Following a doctor adds their posts to the student's Home feed.  
**FR-FOLL-003:** Premium students can only message doctors they currently follow.  
**FR-FOLL-004:** Doctors gain follower count; follower count is visible on their profile.  
**FR-FOLL-005:** Doctors cannot disable student follow or messaging from followed premium students.  
**FR-FOLL-006:** Unfollowing a doctor removes that doctor from the student's Home feed and revokes messaging access.  

### 3.8 Doctor Post Upload (FR-POST)

**FR-POST-001:** Only verified doctors can upload posts.  
**FR-POST-002:** Free doctor post limit: 5 posts per week (resets every Monday at 00:00 IST).  
**FR-POST-003:** Deleting a post does NOT restore the weekly post limit.  
**FR-POST-004:** Free doctor video limit: 30 seconds maximum.  
**FR-POST-005:** Premium doctor: unlimited posts per week.  
**FR-POST-006:** Premium doctor video limit: 2 minutes maximum.  
**FR-POST-007:** All posts must use the fixed case template (random caption-only posts are rejected by validation).  
**FR-POST-008:** Doctors can edit posts after publishing.  
**FR-POST-009:** Videos must be compressed before upload (client-side + server-side validation).  
**FR-POST-010:** All media stored in Firebase Storage with private signed URLs.  

### 3.9 Fixed Case Template (FR-TMPL)

Every post must include (all required unless marked optional):
- Case title
- Disease/topic category (from fixed list)
- Symptoms
- Possible cause
- Ayurvedic explanation
- Dosha involvement
- Treatment principle
- Medicine/herb category
- Diet/lifestyle advice
- Educational disclaimer (auto-appended)
- Tags (at least 1)
- Photo/video upload (at least 1 media)
- Privacy consent checkboxes (all must be checked):
  1. "I confirm this case is for educational purposes only."
  2. "I confirm patient identity is hidden or valid consent has been taken."
  3. "I confirm no personal patient information is visible."
  4. "I accept full responsibility for the uploaded content."
  5. "I understand the post can be hidden, removed, or reviewed after reports/admin action."

**FR-TMPL-001:** All 5 privacy checkboxes must be checked before post can be submitted.  
**FR-TMPL-002:** Post goes live immediately after all checkboxes are confirmed and validation passes.  
**FR-TMPL-003:** Server-side validation enforces template completeness.  

### 3.10 Post Privacy Rules (FR-PRIV)

**FR-PRIV-001:** Face blur is required if disease is not face-related.  
**FR-PRIV-002:** No patient phone, address, ID, hospital number, or prescription ID visible.  
**FR-PRIV-003:** No external sharing links on any post.  
**FR-PRIV-004:** No download option for any post or media.  
**FR-PRIV-005:** FLAG_SECURE enabled on all app screens to prevent system screenshots.  
**FR-PRIV-006:** Warning displayed: "Copying, recording, or redistributing medical content is prohibited."  

### 3.11 Comments (FR-CMMT)

**FR-CMMT-001:** Only verified students can comment on posts.  
**FR-CMMT-002:** Free and premium students can comment.  
**FR-CMMT-003:** Doctors can reply to comments on their own posts.  
**FR-CMMT-004:** Any user can report a comment.  
**FR-CMMT-005:** Abusive comments can be deleted by the doctor (post owner) or admin.  

### 3.12 Saved Posts (FR-SAVE)

**FR-SAVE-001:** Verified students can save posts inside the app.  
**FR-SAVE-002:** Saved posts are accessible only inside VaidyaVerse.  
**FR-SAVE-003:** No download option for saved posts.  
**FR-SAVE-004:** No external sharing from saved posts.  

### 3.13 Daily Quiz (FR-QUIZ)

**FR-QUIZ-001:** Daily quiz shows 5 questions per day.  
**FR-QUIZ-002:** Before starting quiz, app MUST ask student to confirm/select their year (BAMS Year 1–5, MD Ay Year 1–3, Intern, Diploma, General).  
**FR-QUIZ-003:** Quiz questions are filtered by selected year.  
**FR-QUIZ-004:** No negative marking.  
**FR-QUIZ-005:** Quiz resets daily at 00:00 IST.  
**FR-QUIZ-006:** Quiz types: MCQ, True/False, Disease identification, Dosha-based, Herb/medicine, Case-based clinical.  
**FR-QUIZ-007:** First 2–3 lines of explanation shown free; full explanation requires premium.  
**FR-QUIZ-008:** Completing the daily quiz counts as daily streak activity.  
**FR-QUIZ-009:** Quiz content provided by app owner (year-wise); doctors can contribute questions (pending admin approval).  
**FR-QUIZ-010:** Doctor-contributed questions receive admin review before appearing in quiz.  
**FR-QUIZ-011:** Approved doctor quiz contributors receive a contributor badge.  

### 3.14 Streak System (FR-STRK)

**FR-STRK-001:** Streak increments when student completes daily quiz or daily learning activity.  
**FR-STRK-002:** Streak breaks if no qualifying activity is completed in a calendar day (IST).  
**FR-STRK-003:** Streak milestones:
  - 3-day: Badge awarded
  - 7-day: Free premium case unlock
  - 15-day: Extra interaction reward
  - 30-day: Achievement badge
  - 60-day: Premium discount notification
  - 100-day: Top Learner badge
**FR-STRK-004:** Push notification sent when streak is about to break (no activity by 20:00 IST).  
**FR-STRK-005:** Push notification sent when milestone is reached.  

### 3.15 Premium Subscriptions (FR-PREM)

**FR-PREM-001:** Student premium plans: ₹49/month, ₹499/year.  
**FR-PREM-002:** Doctor premium plans: ₹49/month, ₹499/year.  
**FR-PREM-003:** 7-day free trial: once per verified identity (tied to verified name + phone/email).  
**FR-PREM-004:** Trial starts only when user activates subscription auto-renewal in Google Play.  
**FR-PREM-005:** If user does not cancel before 7 days, payment is automatically debited by Google Play.  
**FR-PREM-006:** Trial is blocked if same verified identity previously used a trial (even after account recreation).  
**FR-PREM-007:** No cross-plan trial: if yearly trial used, monthly trial blocked; vice versa.  
**FR-PREM-008:** No grace period: payment failure or cancellation = instant premium lock.  
**FR-PREM-009:** All payment processing via Google Play Billing; backend verifies purchase token before activating premium.  
**FR-PREM-010:** App never unlocks premium based on client-side response alone.  

### 3.16 Post Boost (FR-BOOS)

**FR-BOOS-001:** Boost plans: 1 day (₹9), 5 days (₹39), 7 days (₹99), 15 days (₹199).  
**FR-BOOS-002:** No free trial for boost.  
**FR-BOOS-003:** Boost workflow: Doctor requests → Admin approves → Doctor pays → Backend verifies → Boost starts.  
**FR-BOOS-004:** Boost does not start if admin has not approved.  
**FR-BOOS-005:** Boost does not start if payment is not verified by backend.  
**FR-BOOS-006:** Once boost is paid and active, no refund.  
**FR-BOOS-007:** Boost timer visible to doctor on post analytics.  
**FR-BOOS-008:** Boosted posts appear in all users' Home and Explore feeds.  
**FR-BOOS-009:** Reported posts can be boosted only after admin review clears the report.  
**FR-BOOS-010:** When boost duration ends, boosted reach stops instantly.  

### 3.17 Direct Messaging (FR-MSG)

**FR-MSG-001:** Only premium students can send messages.  
**FR-MSG-002:** Premium students can only message doctors they currently follow.  
**FR-MSG-003:** Messages are unlimited in count.  
**FR-MSG-004:** Image attachments: up to 5 MB.  
**FR-MSG-005:** PDF/document attachments: up to 10 MB.  
**FR-MSG-006:** No video messages.  
**FR-MSG-007:** Chat warning displayed before first message: "This chat is for educational interaction only. Do not share emergency, personal, or highly sensitive medical information. Messages may be reviewed by the Super Admin for safety, moderation, and legal compliance."  
**FR-MSG-008:** Doctors can message other doctors only with doctor premium.  
**FR-MSG-009:** Users can block, report, and delete chats.  
**FR-MSG-010:** Super Admin can view full chat contents with reason/justification logged in audit.  
**FR-MSG-011:** Medical prescription misuse detection is monitored.  

### 3.18 Reports and Moderation (FR-REPT)

**FR-REPT-001:** Report button available on: posts, comments, messages, profiles.  
**FR-REPT-002:** Report reasons: patient identity visible, wrong medical information, fake doctor, abusive content, spam, harassment, sensitive/inappropriate media, prescription misuse, copyright issue, other.  
**FR-REPT-003:** 1–4 reports: notify Super Admin.  
**FR-REPT-004:** 5+ reports: post auto-hidden until Super Admin review.  
**FR-REPT-005:** Admin can: restore, keep hidden, delete, warn doctor, suspend account, ban account, reject boost, or mark report as false.  
**FR-REPT-006:** Serious safety/privacy reports (patient identity, prescription misuse) are flagged as priority.  

### 3.19 Notifications (FR-NOTF)

Student notifications:
- New post from followed doctor
- Doctor replied to comment
- Daily quiz reminder (10:00 IST default, user-adjustable)
- Streak about to break (20:00 IST)
- Premium trial ending (day 5 and day 6 warning)
- Premium locked (on expiry/payment failure)
- Saved post updated by doctor

Doctor notifications:
- New follower
- New comment/question on post
- Boost approval/rejection
- Post reported/auto-hidden
- Premium reminder before expiry
- Quiz contribution approved

Admin notifications:
- New student verification pending
- New doctor verification pending
- Post reached 5 reports (auto-hidden)
- Serious priority report
- Boost approval request
- Suspicious login detected
- Data deletion request
- Payment failure alert

### 3.20 Safety Center (FR-SAFE)

**FR-SAFE-001:** Safety Center accessible from user profile.  
**FR-SAFE-002:** Safety Center contains: report history, blocked users, privacy settings, data deletion request, community guidelines, health disclaimer, contact support, account deletion option.  

### 3.21 Account Deletion and Data Retention (FR-DELT)

**FR-DELT-001:** Two deletion options: "Delete Account" (soft delete) and "Request Full Data Deletion."  
**FR-DELT-002:** Account deletion removes: username/login access, active sessions, premium access, messaging access, public profile visibility, ability to post/comment/follow/appear in search.  
**FR-DELT-003:** Account deletion retains internally: name, user ID, verification status, quiz history, payment records, reports made/received, moderation history, audit references.  
**FR-DELT-004:** Deleted user displays as "Deleted User" with no profile photo or bio.  
**FR-DELT-005:** Full data deletion request goes to Super Admin for review and processing.  
**FR-DELT-006:** Legally necessary records may be retained even after full data deletion.  

### 3.22 Doctor Analytics (FR-ANLT)

Free doctors see: post views, likes, comments, saves, followers gained, profile visits.  
Premium doctors additionally see: boost performance, advanced engagement breakdown, report warnings.

### 3.23 Doctor Quality Score (FR-DQSC)

**FR-DQSC-001:** Doctor Quality Score is internal — not visible to doctors or students.  
**FR-DQSC-002:** Score factors: verified profile, complete case template usage, useful explanations, student saves, engagement, quiz contribution, low report rate, no privacy violations, consistent posting.  
**FR-DQSC-003:** Score is visible only in admin dashboard.  
**FR-DQSC-004:** Score can be used in Phase 3 for doctor earning eligibility.  

### 3.24 Admin Dashboard (FR-ADMN)

**FR-ADMN-001:** No public admin signup; Super Admin credentials seeded manually.  
**FR-ADMN-002:** Mandatory TOTP 2FA on every login.  
**FR-ADMN-003:** Admin can manage: student verification, doctor verification, posts, reports, comments, messages, quiz, payments, boosts, users, doctor quality scores, data deletion requests, security alerts, audit logs, emergency lock mode.  
**FR-ADMN-004:** All admin actions logged in immutable audit trail.  
**FR-ADMN-005:** Emergency Lock Mode can instantly: stop new posts, stop new messages, stop boost activation, pause payments, force-logout active sessions, hide suspicious content, lock admin panel access except Super Admin.  

---

## 4. Non-Functional Requirements

### 4.1 Security
- All data encrypted at rest and in transit (TLS 1.3+)
- Firebase Auth handles all password hashing (bcrypt internally)
- Admin dashboard: TOTP 2FA, 15-min inactivity logout, device/session tracking
- 5 failed login attempts = 30-minute account lock
- All media served via time-limited signed URLs (not public URLs)
- Firestore rules enforce server-side access control
- Cloud Functions validate all inputs server-side
- No direct client access to admin collections
- Payment verification happens only server-side
- Audit logs are append-only (no edits/deletes)
- FLAG_SECURE on all Flutter screens

### 4.2 Performance
- Home feed loads within 2 seconds on 4G
- Search results appear within 1 second
- Post upload progress shown to user
- Video compressed before upload (target < 50MB for 30s, < 200MB for 2min)
- Daily quiz loads within 1 second

### 4.3 Scalability
- Firestore designed with efficient indexes for feed, search, analytics
- Cloud Functions stateless and horizontally scalable
- Firebase Storage + CDN for media delivery
- Analytics aggregation via scheduled Cloud Functions (not client-side)

### 4.4 Availability
- Target: 99.5% uptime
- Firebase provides built-in redundancy
- Emergency Lock Mode allows graceful degradation

### 4.5 Usability
- Full English + Hindi UI from day one
- Font: Sora (headings) + Inter (body) — Google Fonts
- Dark theme default, light theme optional in settings
- Accessibility: minimum font size 14sp, sufficient color contrast

### 4.6 Privacy and Compliance
- DPDP Act (India) compliant
- User consent collected at signup for data use (including anonymized training data)
- No plain text passwords stored
- Verification documents: admin-only access via signed URLs
- Patient face blur enforced (app-side guidance + admin moderation)
- Data deletion workflow available

### 4.7 Localization
- Supported languages: English (en), Hindi (hi)
- Language selection at signup and changeable in settings
- All UI strings in localization files (ARB for Flutter, JSON for web/admin)
- Doctors can write posts in English or Hindi

---

## 5. System Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Client Layer                       │
│  Flutter Android App │ React Web App │ Next.js Admin │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS / Firebase SDK
┌──────────────────────▼──────────────────────────────┐
│                  Firebase Backend                    │
│  Auth │ Firestore │ Storage │ Cloud Functions │ FCM  │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│              Google Play Billing                     │
│         (Android payment processing)                 │
└─────────────────────────────────────────────────────┘
```

---

## 6. Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-06-29 | VaidyaVerse Team | Initial release |
