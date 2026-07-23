# Data Deletion Policy
# VaidyaVerse

**Version:** 1.0  
**Date:** 2026-06-29  
**Compliance:** Digital Personal Data Protection Act, 2023 (DPDP Act), India  

---

## 1. Overview

VaidyaVerse offers two levels of account and data management:

1. **Delete Account** — Immediate account deactivation (soft delete)
2. **Request Full Data Deletion** — Admin-reviewed erasure of eligible personal data

Both options are accessible from: **Profile → Safety Center → Account Deletion**

---

## 2. Option 1: Delete Account (Soft Delete)

### What Happens Immediately:
| Action | Detail |
|--------|--------|
| Login access removed | Account cannot be used to sign in |
| Active sessions terminated | All devices logged out immediately |
| Premium access locked | No refund; Google Play cancellation separate |
| Messaging access removed | Cannot send or receive messages |
| Public profile hidden | Profile not visible in search or feeds |
| Post authorship anonymized | Posts show "Deleted User" |
| Follow relationships removed | Unfollowed from all doctors |
| Comment authorship anonymized | Comments show "Deleted User" |
| FCM token invalidated | No more push notifications |

### What Is RETAINED Internally (Audit/Retention DB):
| Data | Reason for Retention |
|------|---------------------|
| User ID / Reference ID | Cross-reference in audit logs |
| Full name (internal only) | Fraud prevention, re-registration detection |
| Verification status | Doctor identity tracking |
| Doctor registration reference | Medical council compliance |
| Quiz performance data | Anonymized statistical records |
| Streak/performance data | Anonymized statistics |
| Payment records | 7-year retention (legal/tax) |
| Reports made and received | Moderation integrity |
| Moderation history | Platform safety records |
| Post/comment/message audit references | Audit trail completeness |
| Boost/payment history | Financial records |
| Admin action logs | Immutable audit trail |

### Public Display After Deletion:
- Username → "Deleted User"
- Profile photo → removed (default avatar)
- Bio → removed
- Posts remain visible (anonymized as "Deleted User") unless explicitly deleted
- Comments remain visible (anonymized) unless explicitly deleted

---

## 3. Option 2: Request Full Data Deletion

### Process:
1. User submits request via Safety Center → Data Deletion Request
2. Request sent to Super Admin dashboard
3. Admin reviews request within **30 days**
4. Admin may contact user for identity confirmation if needed
5. Eligible data is deleted or anonymized
6. User notified when processing is complete

### What CAN Be Deleted/Anonymized (if eligible):
- Profile data (name, email, phone, profile photo, bio)
- Student/doctor profile details (college, qualifications)
- Verification documents (student ID, doctor registration)
- Message content (text of messages)
- Saved posts list
- Quiz and streak data (anonymized)
- FCM tokens and device data

### What CANNOT Be Deleted (Legally Required):
| Data | Reason |
|------|--------|
| Payment records | Tax/financial compliance (7-year retention) |
| Audit logs | Immutable by design; required for legal/regulatory |
| Moderation and safety records | Platform safety and legal compliance |
| Fraud prevention data | Platform integrity |
| Reports made by or against the user | Moderation integrity |
| Admin action logs | Accountability requirement |
| Boost payment records | Financial compliance |

---

## 4. Trial Eligibility After Deletion

Even after full data deletion:
- The **verified identity key** (hash of verified name + phone/email) is retained to prevent trial re-use
- Users who re-register with the same verified identity will not receive another free trial
- This is a platform integrity measure, not a punitive one

---

## 5. Doctor-Specific Rules

When a verified doctor's account is deleted:
- All published posts are anonymized ("Deleted Doctor")
- Student saves referencing these posts are retained in the student's saved list (anonymized)
- Doctor registration reference number is retained for medical council compliance
- Doctor quality score is archived (not deleted)

---

## 6. Data Retention Schedule

| Data Type | Retention Period |
|-----------|----------------|
| Active user profile | Retained while account active |
| Soft-deleted account data | Indefinitely (audit purposes) |
| Verification documents | Active period + 2 years post-deletion |
| Payment records | 7 years |
| Audit logs | Permanent |
| Moderation records | Permanent |
| Quiz/streak data (anonymized) | Permanent (anonymized) |
| Session data | 90 days |
| FCM tokens | Deleted on account deletion |
| Chat messages (content) | Deleted on full data deletion approval |

---

## 7. Anonymization Standards

When data is anonymized (rather than deleted):
- Name → replaced with "Deleted User" or random ID
- Email → removed from production DB; reference hash retained
- Phone → removed from production DB; reference hash retained
- Profile photo → deleted from Storage
- Bio → removed
- Verification documents → deleted from Storage after admin confirmation
- Message text → replaced with "[Content Removed]" if full deletion approved

---

## 8. Re-Registration After Deletion

Users who delete their account may create a new account, subject to:
- Fresh verification required (cannot inherit previous verification status)
- Trial eligibility blocked for same verified identity
- Previous moderation history may be considered if the same identity is re-verified
- Banned users may not re-register — attempted re-registration by banned identities may be rejected

---

## 9. Requesting Your Data

Before deleting, you may request a copy of your data:
- Available via Help & Support in the app
- Admin will prepare and send a data export within 30 days
- Export includes: profile data, post list, quiz history, payment history
- Export does NOT include other users' data or admin audit logs

---

## 10. Contact

For data deletion requests or questions:
- Use Safety Center → Data Deletion Request in the app
- Or contact: privacy@vaidyaverse.in *(to be configured at launch)*

---

*This policy complies with the Digital Personal Data Protection Act, 2023 (India). Subject to change with notice.*
