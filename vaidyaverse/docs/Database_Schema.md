# Database Schema
# VaidyaVerse — Firestore Collections

**Version:** 1.0  
**Database:** Firebase Firestore (NoSQL Document Database)  
**Date:** 2026-06-29  

---

## Design Principles

1. **Denormalization**: Data is denormalized for fast reads (Firestore billing is per-read)
2. **Security-first**: No sensitive data in publicly readable collections
3. **Audit trail**: Every sensitive write goes through Cloud Functions which write to `auditLogs`
4. **Signed URLs only**: Media URLs stored as paths; actual URLs generated server-side as time-limited signed URLs
5. **Soft delete**: Most records use `deletedAt` timestamp rather than hard deletion
6. **Three data tiers**: Production DB, Audit/Retention DB (sub-collections), Masked Training Dataset (aggregated, anonymized)

---

## Collections

### `users/{userId}`
Core user account data.

```json
{
  "id": "string (Firebase Auth UID)",
  "role": "student | doctor | admin",
  "email": "string | null",
  "phone": "string | null",
  "displayName": "string",
  "profilePhotoPath": "string (Storage path, not URL)",
  "verificationStatus": "pending | approved | rejected | not_submitted",
  "verificationRejectionReason": "string | null",
  "premiumStatus": "none | trial_active | active | trial_expired | payment_failed | expired | cancelled | locked",
  "premiumPlan": "monthly | yearly | null",
  "premiumExpiry": "timestamp | null",
  "trialUsedMonthly": "boolean",
  "trialUsedYearly": "boolean",
  "trialIdentityKey": "string (hash of verified name+phone/email, for cross-account trial blocking)",
  "language": "en | hi",
  "isBlocked": "boolean",
  "isSuspended": "boolean",
  "suspensionExpiry": "timestamp | null",
  "warningCount": "number",
  "isBanned": "boolean",
  "isDeleted": "boolean",
  "deletedAt": "timestamp | null",
  "fcmToken": "string | null",
  "deviceFingerprint": "string | null",
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "lastActiveAt": "timestamp",
  "consentGivenAt": "timestamp",
  "trainingDataConsentGiven": "boolean"
}
```

**Firestore Rules:**
- Read own document: authenticated user matching UID
- Write: Cloud Functions only (never direct client write)
- Admin read: custom claim `admin: true`

---

### `studentProfiles/{userId}`
Extended student profile data. Only created for users with role=student.

```json
{
  "userId": "string",
  "fullName": "string",
  "course": "BAMS | MD_Ayurveda | Intern | Diploma | General",
  "collegeName": "string",
  "year": "1 | 2 | 3 | 4 | 5 | intern | diploma | general",
  "semester": "string | null",
  "studentIdProofPath": "string (Storage path)",
  "preferredLanguage": "en | hi",
  "selectedYear": "string (for quiz: year1-bams | year2-bams | ... | md-year1 | intern | general)",
  "interestAreas": ["string"],
  "submittedAt": "timestamp",
  "approvedAt": "timestamp | null",
  "approvedBy": "string (admin UID) | null"
}
```

---

### `doctorProfiles/{userId}`
Extended doctor profile data. Only created for users with role=doctor.

```json
{
  "userId": "string",
  "fullName": "string",
  "qualification": "string",
  "registrationNumber": "string",
  "councilProofPath": "string (Storage path)",
  "governmentIdPath": "string (Storage path) | null",
  "profilePhotoPath": "string (Storage path)",
  "specialization": "string",
  "yearsOfExperience": "number",
  "clinicName": "string | null",
  "clinicAddress": "string | null",
  "bio": "string | null",
  "isVerified": "boolean",
  "verifiedBadge": "boolean",
  "verifiedAt": "timestamp | null",
  "verifiedBy": "string (admin UID) | null",
  "weeklyPostCount": "number",
  "weeklyPostResetDate": "timestamp (next Monday 00:00 IST)",
  "totalPostCount": "number",
  "followerCount": "number",
  "quizContributorBadge": "boolean",
  "submittedAt": "timestamp",
  "approvedAt": "timestamp | null",
  "rejectionReason": "string | null"
}
```

---

### `posts/{postId}`
Doctor educational case posts.

```json
{
  "id": "string",
  "authorId": "string (doctor UID)",
  "authorName": "string (denormalized)",
  "authorProfilePhotoPath": "string (denormalized)",
  "authorIsVerified": "boolean (denormalized)",
  "language": "en | hi",
  
  "caseTitle": "string",
  "category": "Kayachikitsa | Panchakarma | Dravyaguna | Rog_Nidana | Shalya_Tantra | Shalakya_Tantra | Bala_Roga | Stri_Roga | Skin | Digestive | Lifestyle | Herbs | General_Clinical",
  "symptoms": "string",
  "possibleCause": "string",
  "ayurvedicExplanation": "string",
  "doshaInvolvement": "string",
  "treatmentPrinciple": "string",
  "medicineCategory": "string",
  "dietLifestyle": "string",
  "tags": ["string"],
  "educationalDisclaimer": "string (auto-appended standard disclaimer)",
  
  "mediaPaths": ["string (Storage paths)"],
  "mediaTypes": ["photo | video"],
  "videoDurationSeconds": "number | null",
  
  "consentChecked": "boolean",
  "privacyChecked": "boolean",
  "patientConsentChecked": "boolean",
  "noPatientInfoChecked": "boolean",
  "responsibilityChecked": "boolean",
  "reviewableChecked": "boolean",
  
  "likeCount": "number",
  "commentCount": "number",
  "saveCount": "number",
  "viewCount": "number",
  "reportCount": "number",
  
  "isHidden": "boolean",
  "hiddenReason": "string | null",
  "hiddenAt": "timestamp | null",
  "hiddenBy": "string (auto | adminUID)",
  
  "isBoosted": "boolean",
  "boostId": "string | null",
  "boostExpiry": "timestamp | null",
  
  "createdAt": "timestamp",
  "updatedAt": "timestamp | null",
  "deletedAt": "timestamp | null"
}
```

---

### `postInteractions/{userId}_{postId}`
Tracks per-user interactions on posts (likes, saves).

```json
{
  "userId": "string",
  "postId": "string",
  "liked": "boolean",
  "saved": "boolean",
  "likedAt": "timestamp | null",
  "savedAt": "timestamp | null"
}
```

---

### `comments/{commentId}`
Comments on posts.

```json
{
  "id": "string",
  "postId": "string",
  "authorId": "string",
  "authorName": "string (denormalized)",
  "authorRole": "student | doctor",
  "authorIsVerified": "boolean",
  "text": "string",
  "parentCommentId": "string | null (for doctor replies)",
  "reportCount": "number",
  "isHidden": "boolean",
  "createdAt": "timestamp",
  "deletedAt": "timestamp | null"
}
```

---

### `chats/{chatId}`
Chat metadata between two users.

```json
{
  "id": "string",
  "participantIds": ["string", "string"],
  "studentId": "string",
  "doctorId": "string",
  "lastMessageText": "string (denormalized, for chat list display)",
  "lastMessageAt": "timestamp",
  "lastMessageSenderId": "string",
  "unreadCountStudent": "number",
  "unreadCountDoctor": "number",
  "isBlocked": "boolean",
  "blockedBy": "string | null",
  "warningShownToStudent": "boolean",
  "createdAt": "timestamp"
}
```

**Access rules:** Only participants and admin can read. Cloud Functions only for writes.

---

### `chats/{chatId}/messages/{messageId}`
Individual messages within a chat.

```json
{
  "id": "string",
  "chatId": "string",
  "senderId": "string",
  "senderRole": "student | doctor",
  "text": "string | null",
  "mediaPath": "string (Storage path) | null",
  "mediaType": "image | pdf | null",
  "mediaSize": "number (bytes) | null",
  "reportCount": "number",
  "isReported": "boolean",
  "isReviewedByAdmin": "boolean",
  "adminReviewedBy": "string | null",
  "adminReviewReason": "string | null",
  "reviewedAt": "timestamp | null",
  "createdAt": "timestamp",
  "deletedAt": "timestamp | null"
}
```

---

### `follows/{followId}`
Follow relationships (student → doctor).

```json
{
  "id": "string (studentId_doctorId)",
  "followerId": "string (student UID)",
  "followingId": "string (doctor UID)",
  "createdAt": "timestamp"
}
```

**Index:** `followerId` (for student's followed list), `followingId` (for doctor's follower count)

---

### `quizQuestions/{questionId}`
Quiz question bank.

```json
{
  "id": "string",
  "question": "string",
  "options": ["string", "string", "string", "string"],
  "correctAnswerIndex": "number (0-3)",
  "explanation": "string (full explanation)",
  "explanationPreview": "string (first 2-3 lines for free users)",
  "type": "MCQ | TrueFalse | DiseaseIdentification | Dosha | Herb | CaseBased",
  "category": "string",
  "yearLevel": "bams-year1 | bams-year2 | bams-year3 | bams-year4 | bams-year5 | md-year1 | md-year2 | md-year3 | intern | diploma | general",
  "subject": "string",
  "language": "en | hi",
  "contributorDoctorId": "string | null",
  "isApproved": "boolean",
  "approvedBy": "string (admin UID) | null",
  "approvedAt": "timestamp | null",
  "createdAt": "timestamp",
  "updatedAt": "timestamp | null"
}
```

---

### `dailyQuizSessions/{userId}_{dateIST}`
Tracks daily quiz completion per user.

```json
{
  "userId": "string",
  "dateIST": "string (YYYY-MM-DD in IST)",
  "yearLevel": "string (selected by student)",
  "questionIds": ["string"],
  "answers": [{"questionId": "string", "selectedIndex": "number", "isCorrect": "boolean"}],
  "score": "number",
  "totalQuestions": "number",
  "completed": "boolean",
  "completedAt": "timestamp | null",
  "streakCounted": "boolean",
  "startedAt": "timestamp"
}
```

---

### `streaks/{userId}`
Student streak tracking.

```json
{
  "userId": "string",
  "currentStreak": "number",
  "longestStreak": "number",
  "lastActivityDate": "string (YYYY-MM-DD in IST)",
  "totalDaysActive": "number",
  "badges": ["3day | 7day | 15day | 30day | 60day | 100day"],
  "milestoneRewards": [{"milestone": "number", "reward": "string", "grantedAt": "timestamp"}],
  "updatedAt": "timestamp"
}
```

---

### `payments/{paymentId}`
Payment records for premium and boost.

```json
{
  "id": "string",
  "userId": "string",
  "type": "premium | boost",
  "planType": "monthly | yearly | boost_1d | boost_5d | boost_7d | boost_15d",
  "purchaseToken": "string (Google Play)",
  "orderId": "string (Google Play)",
  "packageName": "string",
  "productId": "string",
  "status": "trial_active | active | trial_expired | payment_failed | expired | cancelled | refunded",
  "amount": "number (paise)",
  "currency": "INR",
  "verifiedAt": "timestamp",
  "verifiedBy": "backend_function",
  "premiumActivatedAt": "timestamp | null",
  "premiumExpiresAt": "timestamp | null",
  "boostId": "string | null",
  "createdAt": "timestamp",
  "updatedAt": "timestamp"
}
```

---

### `boosts/{boostId}`
Post boost requests and tracking.

```json
{
  "id": "string",
  "postId": "string",
  "doctorId": "string",
  "plan": "1d | 5d | 7d | 15d",
  "planPrice": "number (paise)",
  "status": "requested | approved | pending_payment | active | expired | rejected | payment_failed",
  "requestedAt": "timestamp",
  "approvedAt": "timestamp | null",
  "approvedBy": "string (admin UID) | null",
  "rejectedAt": "timestamp | null",
  "rejectionReason": "string | null",
  "paidAt": "timestamp | null",
  "paymentId": "string | null",
  "startsAt": "timestamp | null",
  "expiresAt": "timestamp | null",
  "remainingHours": "number | null",
  "reachCount": "number"
}
```

---

### `reports/{reportId}`
Content and profile reports.

```json
{
  "id": "string",
  "reportedByUserId": "string",
  "targetType": "post | comment | message | profile",
  "targetId": "string",
  "targetOwnerId": "string",
  "reason": "patient_identity | wrong_info | fake_doctor | abusive | spam | harassment | sensitive_media | prescription_misuse | copyright | other",
  "description": "string | null (optional detail)",
  "isPriority": "boolean (auto-set for patient_identity and prescription_misuse)",
  "status": "pending | reviewed | resolved | dismissed",
  "adminNote": "string | null",
  "resolvedBy": "string (admin UID) | null",
  "adminAction": "restored | hidden | deleted | warned | suspended | banned | boost_rejected | false_report | null",
  "createdAt": "timestamp",
  "resolvedAt": "timestamp | null"
}
```

---

### `notifications/{userId}/items/{notificationId}`
Push notification records.

```json
{
  "id": "string",
  "type": "new_post | comment_reply | quiz_reminder | streak_warning | premium_trial_ending | premium_locked | new_follower | new_comment | boost_approval | post_reported | quiz_approved | saved_post_updated",
  "title": "string",
  "body": "string",
  "data": "object (extra payload for deep linking)",
  "isRead": "boolean",
  "createdAt": "timestamp"
}
```

---

### `auditLogs/{logId}`
Immutable admin action log. **No client writes. No edits or deletes — ever.**

```json
{
  "id": "string",
  "adminId": "string (admin UID)",
  "action": "string (e.g., doctor_approved, post_deleted, user_banned, message_reviewed, emergency_lock_activated)",
  "targetType": "user | post | comment | message | quiz | payment | boost | report | system",
  "targetId": "string | null",
  "targetUserId": "string | null",
  "reason": "string | null",
  "ipAddress": "string",
  "deviceInfo": "string (browser + OS)",
  "sessionId": "string",
  "timestamp": "timestamp",
  "metadata": "object (any additional context)"
}
```

**Firestore Rules:** Admin read-only. Write by Cloud Functions only. No updates or deletes.

---

### `deletionRequests/{requestId}`
Data deletion requests submitted by users.

```json
{
  "id": "string",
  "userId": "string",
  "type": "account_delete | full_data_deletion",
  "reason": "string | null",
  "status": "pending | in_review | approved | completed | rejected",
  "requestedAt": "timestamp",
  "reviewedAt": "timestamp | null",
  "reviewedBy": "string (admin UID) | null",
  "completedAt": "timestamp | null",
  "adminNote": "string | null"
}
```

---

### `doctorQualityScores/{doctorId}`
Internal-only doctor quality scoring. Not visible to doctors or students.

```json
{
  "doctorId": "string",
  "totalScore": "number (0-100)",
  "breakdown": {
    "verifiedProfile": "number (0-10)",
    "templateCompletion": "number (0-15)",
    "usefulExplanations": "number (0-15)",
    "studentSaves": "number (0-15)",
    "engagementScore": "number (0-10)",
    "quizContribution": "number (0-10)",
    "reportRate": "number (0-15, inverse — lower reports = higher score)",
    "privacyViolations": "number (0-10, inverse)",
    "consistencyScore": "number (0-10)"
  },
  "lastCalculatedAt": "timestamp",
  "manualAdjustment": "number | null",
  "manualAdjustmentReason": "string | null",
  "manualAdjustedBy": "string (admin UID) | null"
}
```

---

### `adminSessions/{sessionId}`
Active admin sessions for security monitoring.

```json
{
  "id": "string",
  "adminId": "string",
  "ipAddress": "string",
  "deviceInfo": "string",
  "createdAt": "timestamp",
  "lastActiveAt": "timestamp",
  "expiresAt": "timestamp",
  "isActive": "boolean",
  "twoFactorVerified": "boolean"
}
```

---

### `appConfig/global`
Platform-wide configuration. Controlled by admin only.

```json
{
  "emergencyLockMode": "boolean",
  "emergencyLockReason": "string | null",
  "emergencyLockActivatedAt": "timestamp | null",
  "emergencyLockActivatedBy": "string (admin UID) | null",
  "newPostsAllowed": "boolean",
  "newMessagesAllowed": "boolean",
  "boostActivationAllowed": "boolean",
  "paymentsAllowed": "boolean",
  "maintenanceMode": "boolean",
  "maintenanceMessage": "string | null",
  "updatedAt": "timestamp"
}
```

---

### `appAnalytics/daily_{YYYY-MM-DD}`
Aggregated daily analytics (no raw user data).

```json
{
  "date": "string (YYYY-MM-DD IST)",
  "dau": "number",
  "mau": "number",
  "newStudents": "number",
  "newDoctors": "number",
  "postsCreated": "number",
  "commentsCreated": "number",
  "quizSessionsCompleted": "number",
  "quizCompletionRate": "number",
  "streakMaintenanceRate": "number",
  "newPremiumStudents": "number",
  "newPremiumDoctors": "number",
  "premiumConversions": "number",
  "trialStarts": "number",
  "trialConversions": "number",
  "paymentFailures": "number",
  "boostsActive": "number",
  "boostsStarted": "number",
  "reportsCreated": "number",
  "postsAutoHidden": "number",
  "topCategories": ["string"],
  "topSearchTerms": ["string"],
  "calculatedAt": "timestamp"
}
```

---

## Masked Training Dataset

Separate aggregated collection — **never contains personally identifiable information.**

### `trainingData/postEngagement/{docId}`
```json
{
  "postCategory": "string",
  "tags": ["string"],
  "saveCount": "number",
  "commentCount": "number",
  "viewCount": "number",
  "likeCount": "number",
  "boostPerformance": "number | null",
  "doctorYearsExperience": "number (range bucket, not exact)",
  "language": "en | hi",
  "weekdayPosted": "number (0-6)"
}
```

### `trainingData/quizBehavior/{docId}`
```json
{
  "yearLevel": "string",
  "subject": "string",
  "questionType": "string",
  "correctRate": "number",
  "averageTimeSeconds": "number",
  "streakLengthBucket": "number (0-7 | 8-30 | 31-100 | 100+)"
}
```

---

## Firestore Index Requirements

```
# posts — Feed queries
posts: authorId ASC, createdAt DESC
posts: isHidden ASC, isBoosted ASC, createdAt DESC
posts: category ASC, createdAt DESC
posts: isHidden ASC, createdAt DESC (Explore feed)

# follows — Feed construction
follows: followerId ASC, createdAt DESC

# comments — Post comments
comments: postId ASC, createdAt ASC

# reports — Admin queue
reports: status ASC, isPriority DESC, createdAt ASC
reports: targetId ASC, status ASC

# quizQuestions — Daily quiz
quizQuestions: yearLevel ASC, isApproved ASC, language ASC

# boosts — Admin approval queue
boosts: status ASC, requestedAt ASC
```

---

## Storage Structure

```
gs://vaidyaverse.appspot.com/
├── profilePhotos/{userId}/photo.jpg
├── verificationDocs/
│   ├── students/{userId}/studentId_{timestamp}.pdf
│   └── doctors/{userId}/
│       ├── registration_{timestamp}.pdf
│       └── govId_{timestamp}.pdf
├── postMedia/{postId}/
│   ├── image_0.jpg
│   ├── image_1.jpg
│   └── video_0.mp4
├── chatMedia/{chatId}/{messageId}/
│   ├── image.jpg
│   └── document.pdf
└── quizMedia/{questionId}/image.jpg
```

**Storage Rules:**
- `profilePhotos/`: Owner writes, authenticated reads
- `verificationDocs/`: Owner writes, admin reads only (private)
- `postMedia/`: Doctor writes, verified users read
- `chatMedia/`: Participant writes/reads, admin reads
- All served via server-generated signed URLs (1-hour expiry) — never direct public URLs
