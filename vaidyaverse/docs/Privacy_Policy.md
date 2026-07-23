# Privacy Policy
# VaidyaVerse

**Effective Date:** 2026-06-29  
**Last Updated:** 2026-06-29  
**Version:** 1.0  
**Applicable Region:** India  
**Regulatory Compliance:** Digital Personal Data Protection Act, 2023 (DPDP Act), India  

---

## Health Disclaimer

> **"VaidyaVerse is for Ayurveda education and case discussion only. It is not a replacement for personal medical consultation, diagnosis, prescription, or emergency care."**

---

## 1. Introduction

VaidyaVerse ("we," "our," "the platform," "the app") is a futuristic Ayurveda education and professional networking platform operated in India. We connect verified Ayurveda doctors with Ayurveda students through educational case posts, quizzes, and direct learning interaction.

This Privacy Policy explains:
- What personal data we collect
- Why we collect it
- How we store and protect it
- Who we share it with
- Your rights over your data
- How to request data deletion

By signing up and using VaidyaVerse, you agree to this Privacy Policy. If you do not agree, please do not use the platform.

---

## 2. Data We Collect

### 2.1 Account Data
- Full name
- Email address
- Phone number
- Profile photo
- Password (stored via Firebase Auth using bcrypt hashing — never in plain text)
- Account role (Student / Doctor)
- Preferred language (English / Hindi)
- Date of account creation

### 2.2 Student Verification Data
- Course and year of study
- College name
- Student ID proof document (image or PDF)
- Subject areas of interest
- Selected quiz year level

### 2.3 Doctor Verification Data
- Medical qualification
- Ayurveda registration number
- Medical council / board proof document
- Government ID document (where required)
- Specialization and years of experience
- Clinic/hospital details (optional)

### 2.4 Content Data
- Educational case posts (text, images, videos)
- Post comments and replies
- Quiz answers and scores
- Search queries
- Saved posts list

### 2.5 Messaging Data
- Direct messages between premium students and followed doctors
- Message media (images, PDFs)
- Chat metadata (timestamps, participants)

### 2.6 Activity Data
- Quiz session results and streaks
- Follow actions
- Post views, likes, saves
- Boost requests and payments
- Notification interactions
- App usage times

### 2.7 Payment Data
- Google Play Billing purchase tokens and order IDs
- Subscription plan and status
- Payment timestamps
- We do NOT store credit card numbers or bank account details — payments are handled entirely by Google Play

### 2.8 Technical Data
- Device model and OS version
- IP address
- Device fingerprint (for fraud detection and multi-account prevention)
- FCM notification token
- App session data

### 2.9 Consent Records
- Timestamp of privacy policy acceptance
- Timestamp of training data consent
- Post upload privacy checklist consent timestamps

---

## 3. Why We Collect Data (Legal Basis)

| Data Type | Purpose | Legal Basis |
|-----------|---------|-------------|
| Account data | User identification and authentication | Contractual necessity |
| Verification documents | Manual identity and credential verification | Contractual necessity + legal obligation |
| Content data | Enabling the educational platform | Contractual necessity |
| Activity data | Feed personalization, streak tracking, analytics | Legitimate interest + consent |
| Payment data | Premium subscription and boost management | Contractual necessity + legal obligation |
| Messaging data | Educational interaction between premium users | Contractual necessity |
| Technical data | Security, fraud detection, platform integrity | Legitimate interest |
| Anonymized data | Platform improvement, quiz personalization | Consent (collected at signup) |

---

## 4. Training Data Policy

At signup, we ask for your consent:

> **"VaidyaVerse may use anonymized or masked platform data to improve app safety, recommendations, quiz quality, search, and learning experience. Personal identity details will not be used for model training."**

### 4.1 What We May Use for Training (Anonymized Only)
- Post category and tags
- Number of saves, comments, views (counts only)
- Quiz score patterns by year level (no individual scores linked to identity)
- Streak behavior patterns (length buckets, not individual records)
- Report reason categories (not reporter identity)
- Search trend aggregates
- Follow pattern aggregates
- Boost performance aggregates
- Engagement pattern aggregates

### 4.2 What We Will NEVER Use for Training
- Full name, email, phone number
- Student ID card images or text
- Doctor registration documents
- Any payment details
- Password or authentication data
- Raw private messages
- Patient face images or photos
- Patient identity details
- Any personally identifiable health information

---

## 5. Patient Privacy (For Doctors)

When doctors upload educational case posts on VaidyaVerse:

- **Doctors bear full responsibility** for ensuring patient identity is not exposed in their content.
- Face blur is required for all non-face-related disease cases.
- No patient phone number, address, ID, hospital number, or prescription ID may be visible.
- All doctors must tick all 5 privacy consent checkboxes before publishing a post.
- VaidyaVerse provides the tools and consent framework but relies on doctors to comply.
- If patient identity exposure is detected (by user reports or admin review), the post will be immediately hidden and the doctor may face account suspension.

---

## 6. Data Storage and Security

- **Encryption at rest:** All Firestore data and Storage files are encrypted by Google Cloud (AES-256)
- **Encryption in transit:** All connections use TLS 1.3+
- **Verification documents:** Stored in private Firebase Storage; accessible only by Super Admin via time-limited signed URLs
- **Media:** Post images/videos served via server-generated signed URLs (not public URLs)
- **Messages:** Stored in Firestore with access restricted to participants and Super Admin
- **Audit logs:** Immutable; append-only; cannot be edited or deleted
- **No plain text passwords:** Firebase Auth handles all authentication; we never see or store raw passwords
- **Admin 2FA:** Super Admin login requires TOTP two-factor authentication

---

## 7. Data Sharing

We do NOT sell your personal data to any third party.

We may share data with:

| Recipient | Data Shared | Reason |
|-----------|------------|--------|
| Google Firebase | All platform data | Hosting and backend services |
| Google Play Billing | Purchase tokens | Payment processing |
| Firebase Cloud Messaging | FCM tokens | Push notification delivery |
| Super Admin | All platform data | Platform moderation and safety |
| Law enforcement/courts | Required data | Legal obligation under Indian law |

---

## 8. Data Retention

| Data Type | Retention Period |
|-----------|----------------|
| Active account data | Retained while account is active |
| Deleted account (soft delete) | Login disabled; identity anonymized on profile; data retained in audit DB |
| Payment records | 7 years (legal/tax compliance) |
| Audit logs | Permanent (cannot be deleted) |
| Verification documents | Duration of account + 2 years after deletion |
| Messages | Active until deleted by user; admin audit reference retained |
| Quiz/streak history | Retained; anonymized if full data deletion approved |
| Reports made/received | Permanent in moderation DB |
| Full data deletion (admin-approved) | Eligible data deleted or anonymized; legally required records retained |

---

## 9. Your Rights (Under DPDP Act, India)

You have the right to:

1. **Access:** Request a copy of your personal data
2. **Correction:** Update your profile data within the app
3. **Deletion:** Request account deletion (two options available in Safety Center)
4. **Withdrawal of consent:** Withdraw training data consent at any time (affects future use only)
5. **Grievance redressal:** Contact our Data Privacy Officer

To exercise your rights, use the Safety Center in the app or contact support.

---

## 10. Account Deletion Options

### Option 1: Delete Account (Soft Delete)
- Removes login access, public profile visibility, premium access
- Profile shown as "Deleted User"
- Data retained internally as per retention schedule

### Option 2: Request Full Data Deletion
- Submit request via Safety Center → Data Deletion Request
- Super Admin reviews within 30 days
- Eligible data deleted or anonymized
- Legally required records (payments, audit logs) may be retained
- You will be notified when processing is complete

---

## 11. Cookies and Tracking

- **Mobile app (Android):** No browser cookies. Firebase Analytics SDK used for anonymized usage analytics.
- **Web app:** Session cookies for login. No third-party advertising trackers.
- **Admin dashboard:** Session cookies (HTTP-only, secure) for admin authentication.

---

## 12. Children's Privacy

VaidyaVerse is intended for users 18 years and older, or for students using the app under academic/guardian supervision. We do not knowingly collect data from children under 18 without guardian consent. If you believe a minor has created an account, contact our support team.

---

## 13. Changes to This Policy

We may update this Privacy Policy from time to time. Significant changes will be notified via:
- Push notification to all users
- In-app banner on next login
- Email (if registered)

Continued use after notification constitutes acceptance of the updated policy.

---

## 14. Contact and Grievance Redressal

**Data Privacy Officer / Support:**  
VaidyaVerse  
Email: privacy@vaidyaverse.in *(to be configured at launch)*  
Support: Available via Help & Support in the app  

**Grievance Officer (as required under DPDP Act):**  
Name and contact details to be published at the time of formal business registration.

---

## 15. Governing Law

This Privacy Policy is governed by the laws of India, including the Digital Personal Data Protection Act, 2023. Any disputes will be subject to the jurisdiction of courts in India.
