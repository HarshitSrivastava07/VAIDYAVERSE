# Moderation Policy
# VaidyaVerse

**Version:** 1.0  
**Date:** 2026-06-29  

---

## 1. Overview

VaidyaVerse uses a combination of automated detection and manual Super Admin review to maintain platform safety and integrity. This policy defines how reports are handled, how content is moderated, and what actions the Super Admin can take.

---

## 2. Report System

### 2.1 Who Can Report
Any registered user (student or doctor, verified or unverified) can submit a report.

### 2.2 What Can Be Reported
- **Posts** — via post options menu
- **Comments** — via comment options menu
- **Messages** — via chat options menu
- **Profiles** — via user profile options menu

### 2.3 Report Reasons
| Code | Display Text |
|------|-------------|
| `patient_identity` | Patient identity visible |
| `wrong_info` | Wrong or harmful medical information |
| `fake_doctor` | Fake or unverified doctor |
| `abusive` | Abusive or offensive content |
| `spam` | Spam or repeated content |
| `harassment` | Harassment or intimidation |
| `sensitive_media` | Sensitive or inappropriate media |
| `prescription_misuse` | Prescription or medication misuse |
| `copyright` | Copyright violation |
| `other` | Other (with required description) |

### 2.4 Priority Reports
The following reasons trigger **priority review** and appear first in the admin queue:
- `patient_identity` — Immediate action required
- `prescription_misuse` — Potential legal/safety issue
- `fake_doctor` — Platform integrity risk

---

## 3. Auto-Moderation Rules

### 3.1 Auto-Hide Threshold
- **1–4 reports** on a post → Super Admin notified; post remains visible
- **5 or more reports** on a post → Post automatically hidden pending admin review

### 3.2 Auto-Hide Behavior
- Post is hidden from all users' feeds immediately
- Post author (doctor) is notified: "Your post has been temporarily hidden due to multiple reports. It is under review."
- Post is added to admin review queue with "Pending Review" status

### 3.3 Auto-Hide Exceptions
- A post that has been cleared by admin review resets its report threshold (future reports start fresh count)
- Auto-hide applies only to posts; comments and messages are flagged but not auto-hidden

---

## 4. Admin Review Workflow

### 4.1 Report Queue (Admin Panel)
Reports appear in the admin panel under the **Reports** section, sorted by:
1. Priority reports (patient_identity, prescription_misuse) — top
2. Auto-hidden posts (5+ reports) — next
3. All other reports — chronological

### 4.2 Admin Review Steps
For each reported item, admin can:
1. View the full content (post, comment, message, or profile)
2. View all reports submitted for this item (count, reasons, descriptions)
3. View reporter identities (internal only)
4. Choose an action

### 4.3 Admin Actions Available

| Action | Effect |
|--------|--------|
| **Restore** | Un-hide content; mark report as dismissed; reset report count |
| **Keep Hidden** | Content stays hidden; report remains active |
| **Delete Content** | Content permanently removed; report resolved |
| **Warn User** | Warning sent to content creator; logged in audit |
| **Suspend Account** | Account suspended for defined period |
| **Ban Account** | Account permanently banned |
| **Reject Boost** | If post had active boost, boost is cancelled |
| **Mark as False Report** | Report dismissed as false; reporter flagged |
| **Escalate** | Mark for priority follow-up |

### 4.4 Admin Action Logging
Every admin action is logged in the immutable audit log with:
- Admin UID
- Action taken
- Target content/user ID
- Reason provided by admin
- IP address and device info
- Timestamp

---

## 5. Doctor-Specific Moderation

### 5.1 Post Violations
| Violation | First Offense | Repeat Offense |
|-----------|--------------|----------------|
| Patient identity exposure | Post deleted + Warning | Suspension 7 days |
| Medical misinformation | Post hidden + Warning | Suspension 30 days |
| Wrong case template | Post rejected (not published) | N/A |
| Abusive content | Post deleted + Warning | Suspension |
| Prescription misuse | Post deleted + Warning + Review | Suspension / Ban |

### 5.2 Doctor Quality Score Impact
Admin actions reduce a doctor's internal quality score:
- Each warning: -5 points
- Each temporary suspension: -15 points
- Privacy violation: -20 points
- Permanent ban: score archived at 0

---

## 6. Student-Specific Moderation

| Violation | First Offense | Repeat Offense |
|-----------|--------------|----------------|
| Abusive comments | Comment deleted + Warning | Comment restriction 7 days |
| Spam | Comment/account restricted | Suspension |
| Harassment | Warning + Message review | Suspension / Ban |
| Misuse of premium messaging | Warning | Premium suspension without refund |

---

## 7. Emergency Moderation

The Super Admin can activate **Emergency Lock Mode** to halt all platform activity instantly when there is:
- Suspected hacking or data breach
- Mass patient privacy violation
- Coordinated spam or bot attack
- Platform abuse that cannot be handled with individual actions
- Security incident requiring platform-wide response

### Emergency Lock Mode Effects:
- All new post uploads blocked
- All new messages blocked
- All boost activations paused
- Payment processing paused
- All active sessions force-logged out (except Super Admin)
- Suspicious content hidden
- Admin panel locked except Super Admin verified session
- Security alert sent to admin backup email/phone

---

## 8. Fake Engagement Detection

VaidyaVerse monitors for:
- Same-device multiple accounts (device fingerprint tracking)
- Abnormally rapid follower gain
- Repeated similar reports from same user (false reporting)
- Bot-like quiz completion patterns
- Bulk comment posting
- Boost abuse (same doctor repeatedly requesting boosts for minimal-content posts)

Detection triggers manual admin review, not automatic bans.

---

## 9. Appeals

Users who believe their content was unfairly removed or account unfairly actioned may:
1. Contact support via Help & Support in the app
2. Submit an appeal with explanation
3. Super Admin reviews appeal within 7 business days
4. Admin decision is final

---

## 10. Report Abuse Policy

Users who repeatedly submit false or malicious reports will:
1. Receive a warning
2. Have their reporting access monitored
3. If abuse continues: reporting feature restricted for their account

---

## 11. Legal Cooperation

VaidyaVerse will cooperate fully with:
- Law enforcement requests under Indian law
- Medical council investigations regarding registered doctors
- Court orders requiring data disclosure

All such cooperations are logged in the audit trail.

---

## 12. Moderation Transparency

- Users are notified when their content is hidden, removed, or when their account is warned/suspended
- The reason for the action is provided
- Admin identity is not disclosed to the reported user
- Moderation records are maintained permanently

---

*This Moderation Policy is subject to updates. All changes will be communicated to users in advance.*
