  # Testing Checklist
# VaidyaVerse Full MVP

**Version:** 1.0  
**Date:** 2026-06-29  

> All items must pass before public launch. Mark each test with: ✅ Pass | ❌ Fail | ⏳ Pending

---

## 1. Authentication & Signup

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 1.1 | Phone OTP signup — valid number | OTP received within 60 sec; account created | ⏳ |
| 1.2 | Phone OTP signup — invalid number | Error shown; no OTP sent | ⏳ |
| 1.3 | OTP expiry | OTP rejected after 5 min | ⏳ |
| 1.4 | OTP 3 attempts exceeded | Account locked; error shown | ⏳ |
| 1.5 | Email/password signup | Account created; verification email sent | ⏳ |
| 1.6 | Google Sign-In | Account created/linked | ⏳ |
| 1.7 | Duplicate signup (same email) | Error: account already exists | ⏳ |
| 1.8 | Weak password rejected | Error shown; signup blocked | ⏳ |
| 1.9 | Health disclaimer shown on signup | Disclaimer appears before signup completes | ⏳ |
| 1.10 | Role selection required | Cannot proceed without selecting Student/Doctor | ⏳ |

---

## 2. Student Verification

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 2.1 | Submit full student verification | Documents uploaded; status shows "Pending" | ⏳ |
| 2.2 | Admin approves student verification | Student receives push notification; gains verified status | ⏳ |
| 2.3 | Admin rejects student verification | Student receives rejection reason via notification | ⏳ |
| 2.4 | Unverified student: attempt to comment | Blocked with "Verification required" message | ⏳ |
| 2.5 | Unverified student: attempt to use quiz | Blocked | ⏳ |
| 2.6 | Unverified student: attempt premium | Blocked | ⏳ |
| 2.7 | Verification document: admin-only access | Direct URL returns 403 for non-admin | ⏳ |
| 2.8 | Signed URL expires | Media inaccessible after 1 hour | ⏳ |

---

## 3. Doctor Verification

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 3.1 | Submit full doctor verification | Documents uploaded; status shows "Pending" | ⏳ |
| 3.2 | Admin approves doctor verification | Doctor receives "Verified Doctor" badge; can post | ⏳ |
| 3.3 | Admin rejects doctor verification | Doctor notified with reason | ⏳ |
| 3.4 | Unverified doctor: attempt to post | Blocked | ⏳ |
| 3.5 | Unverified doctor: attempt to comment | Blocked | ⏳ |
| 3.6 | Doctor registration doc: admin-only | Direct URL returns 403 | ⏳ |
| 3.7 | Verified doctor badge visible on profile | Badge shown correctly | ⏳ |

---

## 4. Doctor Post Upload

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 4.1 | Upload valid case post (all fields) | Post published immediately | ⏳ |
| 4.2 | Upload without case title | Validation error; post blocked | ⏳ |
| 4.3 | Upload without all 5 privacy checkboxes | Post blocked; checkboxes highlighted | ⏳ |
| 4.4 | Upload with random caption only (no template) | Server-side validation rejects post | ⏳ |
| 4.5 | Free doctor: 5th post this week | Post published; counter shows 5/5 | ⏳ |
| 4.6 | Free doctor: 6th post this week | Blocked; shows weekly limit reached | ⏳ |
| 4.7 | Free doctor: delete post; try 6th | Still blocked (delete does not restore limit) | ⏳ |
| 4.8 | Free doctor: video > 30 seconds | Rejected with time limit error | ⏳ |
| 4.9 | Premium doctor: post 10 in same week | All posts publish (unlimited) | ⏳ |
| 4.10 | Premium doctor: video up to 2 minutes | Accepted | ⏳ |
| 4.11 | Weekly limit resets Monday | Monday 00:00 IST: counter resets | ⏳ |
| 4.12 | Edit published post | Changes saved and reflected immediately | ⏳ |
| 4.13 | Video compressed before upload | Upload size within limits; quality acceptable | ⏳ |
| 4.14 | Post media served via signed URL | Media URL is time-limited; expires after 1 hour | ⏳ |

---

## 5. Privacy Checklist

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 5.1 | All 5 checkboxes ticked → post | Post publishes | ⏳ |
| 5.2 | Missing any 1 checkbox → post | Post blocked | ⏳ |
| 5.3 | FLAG_SECURE: system screenshot attempt | Screenshot shows blank/black screen | ⏳ |
| 5.4 | Screenshot warning shown on resume | "Redistribution prohibited" message visible | ⏳ |
| 5.5 | No download button on any post | Download option not present in UI | ⏳ |
| 5.6 | No external share on post | Share option not available | ⏳ |

---

## 6. Home and Explore Feed

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 6.1 | Student follows doctor → doctor appears in home feed | Doctor's posts in home feed | ⏳ |
| 6.2 | Student unfollows doctor → doctor removed from home feed | Posts no longer in feed | ⏳ |
| 6.3 | Boosted post appears in home + explore | Boosted post visible with "Recommended" label | ⏳ |
| 6.4 | Explore shows all verified doctor posts | All approved posts visible | ⏳ |
| 6.5 | Daily quiz reminder shown in home feed | Reminder card visible | ⏳ |
| 6.6 | Streak widget visible in home | Streak count displayed | ⏳ |
| 6.7 | Hidden post not shown in any feed | Hidden post absent from all feeds | ⏳ |

---

## 7. Search

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 7.1 | Search by doctor name | Correct doctor results returned | ⏳ |
| 7.2 | Search by disease/topic | Relevant posts returned | ⏳ |
| 7.3 | Search by category | Category-filtered results | ⏳ |
| 7.4 | Search by tag | Tag-filtered results | ⏳ |
| 7.5 | Empty search: popular suggestions shown | Trending topics and doctors visible | ⏳ |

---

## 8. Follow System

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 8.1 | Verified student follows doctor | Follow persisted; doctor follower count +1 | ⏳ |
| 8.2 | Unverified student follows doctor | Blocked | ⏳ |
| 8.3 | Premium student follows doctor → can message | Messaging button unlocked | ⏳ |
| 8.4 | Student unfollows doctor who they message | Messaging access revoked | ⏳ |

---

## 9. Comment System

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 9.1 | Verified student comments on post | Comment posted | ⏳ |
| 9.2 | Unverified student comments | Blocked | ⏳ |
| 9.3 | Doctor replies to comment | Reply appears as sub-comment | ⏳ |
| 9.4 | User reports a comment | Report submitted to admin queue | ⏳ |

---

## 10. Saved Posts

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 10.1 | Verified student saves post | Post appears in saved list | ⏳ |
| 10.2 | Saved post: no download option | Download not available | ⏳ |
| 10.3 | Saved post: no external share | Share not available | ⏳ |

---

## 11. Report System — 5-Report Auto-Hide

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 11.1 | 4 reports on post | Post remains visible; admin notified | ⏳ |
| 11.2 | 5th report on post | Post immediately hidden | ⏳ |
| 11.3 | Auto-hidden post: admin restores | Post visible again; report count reset | ⏳ |
| 11.4 | Auto-hidden post: admin deletes | Post permanently removed | ⏳ |
| 11.5 | Priority report: patient_identity | Appears first in admin queue | ⏳ |
| 11.6 | False report: admin marks as false | Post restored; reporter flagged | ⏳ |
| 11.7 | Same user reports same target twice | Second report rejected; reportCount unchanged | ⏳ |

---

## 12. Admin Login Security

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 12.1 | Admin login without 2FA | Blocked; TOTP required | ⏳ |
| 12.2 | Admin login with correct TOTP | Login succeeds | ⏳ |
| 12.3 | Admin login with wrong TOTP | Login failed | ⏳ |
| 12.4 | 5 failed admin login attempts | Account locked 30 min | ⏳ |
| 12.5 | Admin inactivity 15 min | Auto-logout | ⏳ |
| 12.6 | Admin login alert | Email + phone notification on login | ⏳ |
| 12.7 | No public admin registration page | URL returns 404/redirect | ⏳ |
| 12.8 | Admin callable function without active 2FA session | Function rejects request even if admin claim exists | ⏳ |

---

## 13. Admin Audit Logs

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 13.1 | Doctor approved by admin | Audit log entry created | ⏳ |
| 13.2 | Post deleted by admin | Audit log entry with target post ID | ⏳ |
| 13.3 | Message viewed by admin | Audit log entry with reason | ⏳ |
| 13.4 | Attempt to edit audit log | Blocked by Firestore rules | ⏳ |
| 13.5 | Attempt to delete audit log | Blocked by Firestore rules | ⏳ |

---

## 14. Google Play Billing

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 14.1 | Start trial | Trial active; 7 days timer starts | ⏳ |
| 14.2 | Cancel trial before 7 days | No charge; premium locks at trial end | ⏳ |
| 14.3 | Trial expires without cancel | Google Play charges; premium stays active | ⏳ |
| 14.4 | Successful monthly payment | Backend verifies token; premium activated | ⏳ |
| 14.5 | Failed payment | Premium locks immediately | ⏳ |
| 14.6 | Subscription cancelled | Premium active until period end, then locks | ⏳ |
| 14.7 | Premium never activated from app-only response | Verified: backend check required | ⏳ |
| 14.8 | Same identity trial twice | Second trial blocked | ⏳ |
| 14.9 | Reinstall app same account | Premium status correctly restored from backend | ⏳ |

---

## 15. Premium Unlock and Lock

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 15.1 | Premium active: messaging unlocked | Student can message followed doctors | ⏳ |
| 15.2 | Premium active: full quiz explanation | Full explanation shown | ⏳ |
| 15.3 | Premium expired: messaging locked | Messaging blocked instantly | ⏳ |
| 15.4 | Premium locked: quiz explanation locked | Only preview shown | ⏳ |
| 15.5 | Doctor premium: unlimited posts | Post count not limited | ⏳ |
| 15.6 | Doctor premium expires: post limit returns | 5/week limit reapplied | ⏳ |

---

## 16. Boost System

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 16.1 | Doctor requests boost | Status: Requested; admin notified | ⏳ |
| 16.2 | Admin approves boost | Status: Pending Payment; payment option shown to doctor | ⏳ |
| 16.3 | Doctor pays boost | Backend verifies; boost starts | ⏳ |
| 16.4 | Boost without admin approval | Payment option not available | ⏳ |
| 16.5 | Boost payment fails | Boost does not start | ⏳ |
| 16.6 | Boost timer visible | Timer shows remaining hours/days | ⏳ |
| 16.7 | Boost duration ends | Boosted reach stops; label removed | ⏳ |
| 16.8 | Reported post: boost request | Blocked until admin clears report | ⏳ |
| 16.9 | Admin rejects boost | Doctor notified with reason | ⏳ |
| 16.10 | Doctor pays with product ID not matching approved boost plan | Payment rejected; boost does not start | ⏳ |

---

## 17. Messaging

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 17.1 | Free student: message doctor | Blocked; premium required | ⏳ |
| 17.2 | Premium student + follow → message | Chat opens | ⏳ |
| 17.3 | Premium student + not following → message | Blocked; follow required | ⏳ |
| 17.4 | Chat warning on first message | Disclaimer shown | ⏳ |
| 17.5 | Image attachment > 5 MB | Rejected | ⏳ |
| 17.6 | PDF attachment > 10 MB | Rejected | ⏳ |
| 17.7 | Video attachment | Blocked (no video messages) | ⏳ |
| 17.8 | Admin views full chat | Chat visible; audit log entry created with reason | ⏳ |
| 17.9 | User blocks another user | Messages blocked; conversation hidden | ⏳ |
| 17.10 | Report a message | Report submitted to admin queue | ⏳ |
| 17.11 | Student unfollows doctor after chat exists | Student send blocked; doctor reply policy remains enforced | ⏳ |
| 17.12 | Non-participant attempts chat media read | Storage rules return 403 | ⏳ |

---

## 18. Daily Quiz

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 18.1 | Open quiz without year set | App asks student to select year first | ⏳ |
| 18.2 | Select year, start quiz | 5 questions from selected year shown | ⏳ |
| 18.3 | Complete 5 questions | Streak incremented; results shown | ⏳ |
| 18.4 | Quiz resets at 00:00 IST | New quiz available next day | ⏳ |
| 18.5 | No negative marking | Wrong answer does not reduce score | ⏳ |
| 18.6 | Free user: explanation preview only | Only 2-3 lines shown | ⏳ |
| 18.7 | Premium user: full explanation | Full explanation shown | ⏳ |
| 18.8 | Same quiz not repeatable same day | Retake blocked | ⏳ |

---

## 19. Streak System

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 19.1 | Complete quiz: streak increments | Streak +1 | ⏳ |
| 19.2 | Miss a day: streak breaks | Streak resets to 0 | ⏳ |
| 19.3 | 3-day streak | Badge awarded | ⏳ |
| 19.4 | 7-day streak | Free premium case unlock + badge | ⏳ |
| 19.5 | 100-day streak | Top Learner badge | ⏳ |
| 19.6 | Streak reminder notification | Sent at 20:00 IST if no activity | ⏳ |

---

## 20. Notifications

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 20.1 | New post from followed doctor | Push notification sent | ⏳ |
| 20.2 | Doctor replies to comment | Student notified | ⏳ |
| 20.3 | Premium trial ending | Day 5 and Day 6 warnings sent | ⏳ |
| 20.4 | Premium locked | Immediate push notification | ⏳ |
| 20.5 | Admin: 5 reports on post | Admin notified | ⏳ |

---

## 21. Account Deletion

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 21.1 | Delete account | Login disabled; profile shows "Deleted User" | ⏳ |
| 21.2 | Deleted account: sign-in attempt | Login fails | ⏳ |
| 21.3 | Deleted account: name on posts | Shows "Deleted User" | ⏳ |
| 21.4 | Payment records after deletion | Records retained in audit DB | ⏳ |

---

## 22. Full Data Deletion Request

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 22.1 | Submit deletion request | Appears in admin panel | ⏳ |
| 22.2 | Admin approves and processes | Eligible data deleted/anonymized | ⏳ |
| 22.3 | Admin completes deletion | User notified | ⏳ |
| 22.4 | Audit logs retained | Audit logs not deleted | ⏳ |
| 22.5 | Payment records retained | Not deleted | ⏳ |

---

## 23. Emergency Lock Mode

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 23.1 | Admin activates Emergency Lock | All writes blocked; sessions force-logged out | ⏳ |
| 23.2 | New post during lock | Post upload blocked | ⏳ |
| 23.3 | New message during lock | Message blocked | ⏳ |
| 23.4 | Boost activation during lock | Boost blocked | ⏳ |
| 23.5 | Admin deactivates lock | Normal operation resumes | ⏳ |
| 23.6 | Lock activation logged | Audit log entry with reason | ⏳ |

---

## 24. Database Backup and Security

| # | Test Case | Expected Result | Status |
|---|----------|----------------|--------|
| 24.1 | Daily Firestore backup | Export created in GCS daily | ⏳ |
| 24.2 | Restore from backup (test run) | Data restorable from last backup | ⏳ |
| 24.3 | Security alerts on suspicious login | Alert sent to admin backup contact | ⏳ |
| 24.4 | Non-admin cannot access admin collections | Firestore rule test: 403 returned | ⏳ |
| 24.5 | No raw DB access from frontend | All operations via backend/Cloud Functions | ⏳ |
