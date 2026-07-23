# Admin Panel Requirements
# VaidyaVerse — Super Admin Dashboard Specification

**Version:** 1.0  
**Date:** 2026-06-29  
**Tech Stack:** Next.js 14 (App Router) + Firebase Admin SDK  
**Access:** Single Super Admin only  

---

## 1. Security Architecture

### 1.1 Authentication
- **No public signup page** — admin credentials seeded via Firebase Admin SDK CLI script
- Credentials: secure email + 20+ character password
- **Mandatory TOTP 2FA** (Google Authenticator) on every login — no bypass
- Backup recovery: verified backup email + phone for Super Admin only

### 1.2 Session Security
- JWT session tokens: 15-minute expiry + refresh
- **Auto-logout after 15 minutes of inactivity** (client + server invalidation)
- Session stored in HTTP-only, Secure, SameSite=Strict cookies
- Each session tracked in `adminSessions` Firestore collection

### 1.3 Access Control
- All admin panel API routes verify:
  1. Valid JWT session cookie
  2. Firebase custom claim `role: "admin"`
  3. 2FA session verified flag
  4. Active session not expired
- No direct Firestore access from browser — all operations through Next.js API routes
- Emergency Lock Mode: when active, all admin API routes except `deactivateEmergencyLock` check for Super Admin verified session

### 1.4 Security Headers
```
Content-Security-Policy: default-src 'self'; script-src 'self'; ...
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000; includeSubDomains
Referrer-Policy: strict-origin-when-cross-origin
```

### 1.5 Login Security
- 5 failed login attempts → 30-minute account lock
- Every login (success or fail): logged in audit trail with IP + device
- Login alert sent to backup email + phone on every successful login
- Anomalous login (unusual IP/time) → alert sent

---

## 2. Dashboard Section

### 2.1 Overview Cards
- Pending Student Verifications (count + "Review" button)
- Pending Doctor Verifications (count + "Review" button)
- Active Reports (count, broken down by priority)
- Active Boost Requests (count + "Approve" button)
- Today's Payments (count + total amount)
- Platform Health Status (green/yellow/red indicator)

### 2.2 Recent Activity Feed
- Last 20 events: new verifications, reports, payments, boosts, alerts
- Color-coded by type

### 2.3 Quick Stats
- Total Verified Students | Total Verified Doctors
- DAU | MAU
- Premium Students | Premium Doctors
- Posts Today | Posts This Week

### 2.4 Alert Banners
- Priority reports (patient identity, prescription misuse) — red banner
- Failed payment alerts
- Suspicious login alerts
- Emergency Lock Mode status (if active: full-width red banner with "Deactivate" button)

---

## 3. Student Verification Section

### 3.1 Verification Queue
Table view with columns:
- Student Name | Email/Phone | Course | College | Year | Submitted Date | Status | Actions

Filter options: All | Pending | Approved | Rejected  
Sort: Newest first (default), Oldest first

### 3.2 Verification Review Panel
When admin clicks a student verification:
- Full profile details displayed
- Student ID proof document viewer (PDF/image)
  - **Logged in audit before showing**: "Admin X viewed student ID proof for student Y"
- Document served via 15-minute signed URL
- Action buttons:
  - **[Approve]** → Sets verificationStatus: approved → Sends notification to student
  - **[Reject]** → Opens rejection reason dialog → Sends notification with reason
- Admin must provide rejection reason (required field, min 20 characters)

### 3.3 Audit Safety
- Accessing student ID document: logged with timestamp, IP, admin UID, student UID
- Approve/reject action: logged with reason

---

## 4. Doctor Verification Section

### 4.1 Verification Queue
Table: Doctor Name | Qualification | Registration Number | Specialization | Submitted Date | Status | Actions

### 4.2 Verification Review Panel
- Full doctor profile (all submitted fields)
- Document viewer for: Medical Council Proof | Government ID (if submitted)
  - Each document view logged in audit
- Profile photo viewer
- Registration number (admin can manually cross-check with council databases)
- Action buttons:
  - **[Approve]** → Sets verified badge → Sends notification
  - **[Reject]** → Reason dialog → Sends notification

---

## 5. Posts Section

### 5.1 Posts List
Table: Post Title | Doctor | Category | Created Date | Status (visible/hidden) | Report Count | Boost Status | Actions

Filters: All | Hidden | Boosted | Reported | By Category | By Doctor

### 5.2 Post Detail View
- Full case template content displayed
- Media viewer (photo/video)
  - Media served via signed URL
- Report history for this post
- Action buttons:
  - **[Hide Post]** (with reason)
  - **[Restore Post]** (resets report count)
  - **[Delete Post]** (permanent, with reason)
  - **[Warn Doctor]**
  - **[View Doctor Profile]**

---

## 6. Reports Section

### 6.1 Report Queue
Table: Report Date | Type (post/comment/msg/profile) | Reason | Reporter | Reported Content Owner | Priority | Status | Actions

Sorted: Priority first → Oldest pending first  
Priority flag: red badge for patient_identity, prescription_misuse  
Auto-hidden flag: yellow badge for posts auto-hidden at 5 reports

### 6.2 Report Review Panel
- Content preview (post, comment, or message)
- All reports on this item (list with reasons and descriptions)
- Content author details
- Admin action panel:
  - **[Restore]** — Dismiss report; restore content
  - **[Keep Hidden]** — Content stays hidden; no further action
  - **[Delete Content]** — Remove content permanently
  - **[Warn User]** — Warning with custom reason
  - **[Suspend User]** — Duration selection (1d, 7d, 30d, permanent)
  - **[Ban User]** — Permanent ban
  - **[Mark False Report]** — Dismiss; flag reporter
  - **[Escalate]** — Mark for follow-up

All actions require a reason (text field, min 10 chars).

---

## 7. Message Review Section

### 7.1 Chat List
Table: Chat ID | Student | Doctor | Last Message Date | Report Count | Reviewed Status

### 7.2 Full Chat Viewer
**SENSITIVE — all actions heavily logged**

Before opening any chat:
- Admin must enter review reason (dropdown + text field)
- Confirmation dialog: "You are about to view private messages between [student] and [doctor]. This action will be logged with your ID, IP, timestamp, and reason."

Chat view:
- Full message thread (text + media)
- Media: served via signed URL
- Each message: timestamp, sender role
- Action per message: [Report this message] [Hide] [Flag]
- Action on entire chat: [Warn both users] [Ban user] [Close report]

**Audit on every action**: admin UID, target chat ID, reason, timestamp, IP

---

## 8. Quiz Management Section

### 8.1 Question Bank
Table: Question | Type | Year Level | Subject | Language | Status (approved/pending) | Contributor

### 8.2 Add Question
Full form to add admin-managed questions:
- Question text
- 4 options
- Correct answer selection
- Full explanation
- Preview text (2-3 lines for free users)
- Type, Year Level, Subject, Language, Category

### 8.3 Doctor Contribution Review
Doctor-contributed questions in separate queue:
- [Approve] → adds to question bank; awards contributor badge to doctor
- [Reject] → reason sent to doctor
- [Edit and Approve] → admin can edit before approving

---

## 9. Payments Section

### 9.1 Payment Dashboard
- Total revenue (this week, this month, lifetime) — from verified payments only
- Premium active: students | doctors
- Trial active: students | doctors
- Recent payment failures

### 9.2 Payment Records Table
Table: User | Plan Type | Amount | Purchase Token | Status | Date | Payment ID

### 9.3 Subscription Status Panel
Per-user premium status lookup:
- Search by user ID or email
- Current status, plan, expiry
- Payment history
- Manual note (admin can add internal notes for edge cases)

### 9.4 Boost Payment Tracking
All boost payments with status, post, doctor, amount, duration.

---

## 10. Boost Approval Section

### 10.1 Boost Request Queue
Table: Post Title | Doctor | Plan | Requested Date | Post Report Status | Actions

### 10.2 Boost Review
- Post preview (full case content)
- Doctor profile summary
- Report history of post (if any)
- Action:
  - **[Approve Boost]** → Status: approved → Doctor notified → Payment option unlocked
  - **[Reject Boost]** → Reason dialog → Doctor notified → No charge
- If post has unresolved reports: admin must clear report first before approving boost

---

## 11. Users Section

### 11.1 User List
Table: Name | Role | Email/Phone | Verified Status | Premium Status | Warning Count | Banned | Actions

Filter: All | Students | Doctors | Banned | Suspended | Premium

### 11.2 User Profile View (Admin)
- All user data (profile, verification status, premium history)
- Posts by doctor (list)
- Reports made and received
- Warning and moderation history
- Payment history
- Admin actions:
  - **[Warn User]**
  - **[Suspend User]** (duration)
  - **[Ban User]** (permanent)
  - **[Unban User]**
  - **[Revoke Premium]**
  - **[Delete Account]** (admin-initiated soft delete)

---

## 12. Doctor Quality Score Section

### 12.1 Score Dashboard
Table: Doctor Name | Total Score | Verified | Template % | Engagement | Report Rate | Consistency | Last Updated

### 12.2 Score Detail View
- Full breakdown of each scoring component
- Historical score trend chart
- Admin manual adjustment:
  - Adjust score up/down with reason
  - Manual adjustment logged in audit

### 12.3 Score Recalculation
- Scores auto-calculated daily via scheduled Cloud Function
- Manual recalculate button for individual doctor

---

## 13. Security Logs Section

### 13.1 Audit Log Table
Table: Timestamp | Admin ID | Action | Target Type | Target ID | IP Address | Device | Reason

Filters:
- Date range
- Action type
- Target type

### 13.2 Log Properties
- **Immutable** — no edit or delete button anywhere in this section
- Logs can be viewed and filtered, never modified
- Export to CSV (admin only, export action itself logged)

### 13.3 Security Alerts Log
Separate tab for automated security events:
- Failed login attempts
- Unusual IP/location logins
- Rate limit violations
- Emergency Lock Mode events

---

## 14. Data Deletion Requests Section

### 14.1 Request Queue
Table: User | Type (account/full deletion) | Requested Date | Reason | Status | Actions

### 14.2 Review Panel
- User profile snapshot (before deletion)
- Request type and reason
- Data inventory: what will be deleted vs. retained
- Action:
  - **[Approve Account Deletion]** → Triggers soft delete
  - **[Approve Full Data Deletion]** → Triggers eligible data deletion/anonymization
  - **[Reject with Reason]** → Sends rejection notification
  - **[Request More Information]** → Sends message to user

---

## 15. Emergency Lock Mode Section

### 15.1 Emergency Lock Panel
Prominent section with:
- Current status: **INACTIVE** (green) / **ACTIVE** (red, flashing)
- If active: shows who activated, when, and reason
- Lock effects summary (what is blocked)

### 15.2 Activate Emergency Lock
- Red button: **[ACTIVATE EMERGENCY LOCK]**
- Confirmation dialog (2 steps):
  1. "Are you sure? This will lock the entire platform."
  2. Enter reason (required, min 20 chars)
  3. Enter TOTP code again (re-verification)
- On activation:
  - `appConfig/global.emergencyLockMode = true`
  - All sessions force-invalidated (except active admin session)
  - Security alert sent to backup contact
  - Audit log entry created

### 15.3 Deactivate Emergency Lock
- Green button: **[DEACTIVATE LOCK]**
- Confirmation with reason required
- TOTP re-verification required
- Audit log entry created

---

## 16. Admin Profile and Settings

### 16.1 Admin Profile
- View current session info: IP, device, session started
- View active sessions (all devices)
- Terminate other sessions

### 16.2 Change Password
- Current password + new password + TOTP verification required

### 16.3 2FA Management
- View 2FA status (always "Enabled — mandatory")
- Re-enroll 2FA device (requires current TOTP)
- Backup recovery options management

### 16.4 Notification Preferences
- Email alerts for: new verifications, priority reports, suspicious logins, emergency events
- Phone alerts for: emergency lock events, security incidents
