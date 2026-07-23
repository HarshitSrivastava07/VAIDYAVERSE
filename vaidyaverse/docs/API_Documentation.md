# API Documentation
# VaidyaVerse — Firebase Cloud Functions

**Version:** 1.0  
**Base:** Firebase Cloud Functions (Node.js/TypeScript)  
**Authentication:** Firebase Auth ID Token (Bearer) required on all endpoints unless marked [PUBLIC]  
**Rate Limiting:** Applied per-user per-endpoint unless noted  

---

## Security Standards

All endpoints:
- Verify Firebase Auth token before processing
- Validate and sanitize all inputs (zod schema validation)
- Check Emergency Lock Mode for write operations
- Return consistent error format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

Success format:
```json
{
  "success": true,
  "data": { ... }
}
```

---

## 1. Auth Functions

### `auth/onUserCreated` (Firestore Trigger)
Triggered when Firebase Auth user is created.
- Creates user document in Firestore with `verificationStatus: "not_submitted"`
- Sets default values for all fields
- Logs audit event

### `auth/setAdminClaim` (HTTPS, Admin SDK only)
Seeds admin custom claim. Not accessible publicly.
- Input: `{ uid: string, role: "admin" }`
- Sets `customClaims: { role: "admin" }`

---

## 2. User Functions

### `POST /users/submitStudentVerification`
**Auth:** Required (role=student)  
**Rate Limit:** 3 submissions per 24 hours  
Submit student verification details.

```typescript
// Request body
{
  fullName: string,       // required
  course: "BAMS" | "MD_Ayurveda" | "Intern" | "Diploma" | "General",
  collegeName: string,
  year: string,
  semester: string | null,
  studentIdProofPath: string,  // Storage path (uploaded via Storage SDK)
  preferredLanguage: "en" | "hi",
  interestAreas: string[],
  selectedYear: string   // Quiz year level
}

// Response
{ success: true, data: { verificationStatus: "pending" } }
```

---

### `POST /users/submitDoctorVerification`
**Auth:** Required (role=doctor)  
**Rate Limit:** 3 submissions per 24 hours

```typescript
// Request body
{
  fullName: string,
  qualification: string,
  registrationNumber: string,
  councilProofPath: string,
  governmentIdPath: string | null,
  profilePhotoPath: string,
  specialization: string,
  yearsOfExperience: number,
  clinicName: string | null,
  clinicAddress: string | null,
  bio: string | null,
  preferredLanguage: "en" | "hi"
}

// Response
{ success: true, data: { verificationStatus: "pending" } }
```

---

### `POST /users/updateProfile`
**Auth:** Required  
Update display name, bio, language preference.

```typescript
{ displayName?: string, bio?: string, language?: "en" | "hi" }
```

---

### `POST /users/updateQuizYearLevel`
**Auth:** Required (role=student, verified)  
Update student's quiz year level preference.

```typescript
{ yearLevel: "bams-year1" | "bams-year2" | "bams-year3" | "bams-year4" | "bams-year5" | "md-year1" | "md-year2" | "md-year3" | "intern" | "diploma" | "general" }
```

---

### `GET /users/getSignedProfileUrl`
**Auth:** Required  
Get time-limited signed URL for profile photo.

```typescript
// Response
{ success: true, data: { url: string, expiresAt: number } }
```

---

## 3. Post Functions

### `POST /posts/create`
**Auth:** Required (role=doctor, verified, premium check for unlimited)  
**Rate Limit:** 10 per minute per doctor  
Create a new educational case post.

```typescript
// Request
{
  caseTitle: string,
  category: PostCategory,
  language: "en" | "hi",
  symptoms: string,
  possibleCause: string,
  ayurvedicExplanation: string,
  doshaInvolvement: string,
  treatmentPrinciple: string,
  medicineCategory: string,
  dietLifestyle: string,
  tags: string[],      // min 1
  mediaPaths: string[], // min 1, max 5 photos or 1 video
  mediaTypes: ("photo" | "video")[],
  videoDurationSeconds: number | null,
  // All 5 consent flags must be true
  consentChecked: true,
  privacyChecked: true,
  patientConsentChecked: true,
  noPatientInfoChecked: true,
  responsibilityChecked: true,
  reviewableChecked: true
}

// Server checks:
// 1. Doctor is verified
// 2. Emergency lock mode not active
// 3. Free doctor: weeklyPostCount < 5
// 4. Free doctor: video <= 30s; Premium: video <= 120s
// 5. All consent flags true
// 6. All required fields present

// Response
{ success: true, data: { postId: string } }
```

---

### `PUT /posts/edit`
**Auth:** Required (post author only)

```typescript
{ postId: string, updates: Partial<PostFields> }
// Allowed update fields: caseTitle, symptoms, possibleCause, ayurvedicExplanation, doshaInvolvement, treatmentPrinciple, medicineCategory, dietLifestyle, tags, mediaPaths, mediaTypes
```

---

### `DELETE /posts/delete`
**Auth:** Required (post author only)  
Soft-deletes post. Does NOT restore weekly post count.

```typescript
{ postId: string }
```

---

### `POST /posts/like`
**Auth:** Required (verified user)  
**Rate Limit:** 30 per minute

```typescript
{ postId: string, liked: boolean }
// Updates postInteractions and post likeCount atomically
```

---

### `GET /posts/getFeedHome`
**Auth:** Required (student, verified)  
Paginated home feed from followed doctors + boosted posts.

```typescript
// Query params: limit (default 20), lastPostId (for pagination)
// Response: { posts: Post[], hasMore: boolean }
```

---

### `GET /posts/getFeedExplore`
**Auth:** Required (verified user) / [PUBLIC for limited preview]  
Paginated explore feed.

```typescript
// Query params: limit, lastPostId, category?, language?
```

---

### `GET /posts/getSignedMediaUrls`
**Auth:** Required (verified user)  
Get time-limited signed URLs for post media.

```typescript
{ postId: string }
// Response: { urls: string[], expiresAt: number }
```

---

## 4. Comment Functions

### `POST /comments/create`
**Auth:** Required (role=student, verified OR role=doctor, verified)  
**Rate Limit:** 20 per minute

```typescript
{ postId: string, text: string, parentCommentId?: string }
// parentCommentId: for doctor replies only; validation enforced
```

---

### `DELETE /comments/delete`
**Auth:** Required (comment author or post owner/admin)

```typescript
{ commentId: string }
```

---

## 5. Follow Functions

### `POST /follows/toggle`
**Auth:** Required (role=student, verified)  
**Rate Limit:** 30 per minute

```typescript
{ doctorId: string, follow: boolean }
// Atomically updates follows collection and doctor followerCount
```

---

### `GET /follows/getFollowing`
**Auth:** Required  
Returns list of doctor IDs the student follows.

---

## 6. Quiz Functions

### `GET /quiz/getDailyQuestions`
**Auth:** Required (role=student, verified)  
Returns today's 5 questions for the student's selected year level.

```typescript
// Checks:
// 1. Year level set (else returns error: YEAR_NOT_SET)
// 2. Quiz not already completed today
// Response: { questions: QuizQuestion[], sessionId: string }
// Note: correct answer NOT included in response
```

---

### `POST /quiz/submitAnswers`
**Auth:** Required (role=student, verified)

```typescript
{
  sessionId: string,
  answers: Array<{ questionId: string, selectedIndex: number }>
}
// Response: { score: number, results: Array<{ correct: boolean, explanation: string | string_preview }> }
// Premium: full explanation; Free: preview only
// Side effect: updates streak
```

---

### `POST /quiz/contributeQuestion`
**Auth:** Required (role=doctor, verified)

```typescript
{
  question: string,
  options: string[],  // exactly 4
  correctAnswerIndex: number,
  explanation: string,
  type: QuizType,
  category: string,
  yearLevel: YearLevel,
  subject: string,
  language: "en" | "hi"
}
// Creates question with isApproved: false; goes to admin review
```

---

## 7. Streak Functions

### `GET /streaks/getMyStreak`
**Auth:** Required

```typescript
// Response: { currentStreak, longestStreak, badges, lastActivityDate }
```

### Streak update is called internally by `quiz/submitAnswers` — not a public endpoint.

---

## 8. Payment Functions

### `POST /payments/verifyPremiumPurchase`
**Auth:** Required (verified student or verified doctor)  
**CRITICAL:** Only this function activates premium. Never trust client-side.

```typescript
{
  purchaseToken: string,
  productId: string,   // e.g., "student_premium_monthly"
  packageName: string  // app package name
}
// Server:
// 1. Rejects if Emergency Lock Mode is active
// 2. Verifies package name and role-specific product ID
// 3. Calls Google Play Developer API to verify token
// 4. Checks token not already used (prevents replay)
// 5. Determines plan type, trial status, and expiry
// 6. Updates user premiumStatus, premiumPlan, premiumExpiry
// 7. Creates payment record
// 8. Returns premium status
```

---

### `POST /payments/verifyBoostPurchase`
**Auth:** Required (role=doctor)

```typescript
{
  purchaseToken: string,
  productId: string,   // e.g., "boost_7d"
  packageName: string,
  boostId: string      // must be in status: "pending_payment"
}
// Server:
// 1. Verifies boost was approved by admin and is pending payment
// 2. Verifies productId matches the approved boost plan
// 3. Checks token not already used (prevents replay)
// 4. Verifies purchase with Google Play API
// 5. Updates boost status to "active", sets startsAt and expiresAt
// 6. Creates payment record
```

---

### `POST /payments/handleGooglePlayWebhook`
**Auth:** Google Play pub/sub signature verification (not user auth)  
Handles subscription status updates from Google Play.

```typescript
// Events: subscription_purchased, subscription_renewed, subscription_canceled, 
//         subscription_expired, subscription_revoked, subscription_paused
// On each event: verify signature, update user premium status accordingly
```

---

## 9. Boost Functions

### `POST /boosts/request`
**Auth:** Required (role=doctor, verified)

```typescript
{ postId: string, plan: "1d" | "5d" | "7d" | "15d" }
// Checks: post not currently under report auto-hide
// Creates boost document with status: "requested"
// Notifies admin
```

---

### `POST /boosts/adminApprove` [ADMIN ONLY]
**Auth:** Required (role=admin + active 2FA admin session)

```typescript
{ boostId: string }
// Updates boost status to "pending_payment"
// Logs audit entry
// Notifies doctor: payment can now be made
```

---

### `POST /boosts/adminReject` [ADMIN ONLY]
**Auth:** Required (role=admin + active 2FA admin session)

```typescript
{ boostId: string, reason: string }
// Updates boost status to "rejected"
// Logs audit entry
// Notifies doctor with reason
```

---

## 10. Message Functions

### `POST /messages/startDoctorChat`
**Auth:** Required (verified premium student following doctor, or verified premium doctor for doctor-to-doctor chat)

```typescript
{ doctorId: string }
// Student flow:
// 1. Verifies active premium from server-side user state
// 2. Verifies doctor is approved
// 3. Verifies student follows the doctor
// 4. Creates or restores a student_doctor chat
// Doctor flow:
// 1. Verifies active premium from server-side user state
// 2. Verifies both doctors are approved
// 3. Creates or restores a doctor_doctor chat
// Returns educational chat warning text for client display
```

---

### `POST /messages/sendMessage`
**Auth:** Required (premium student following doctor, doctor replying in student chat, OR premium doctor-to-doctor)  
**Rate Limit:** 60 messages per minute

```typescript
{
  chatId: string,
  text?: string,
  mediaPath?: string,
  mediaType?: "image" | "pdf",
  mediaSize?: number
}
// Checks:
// 1. Account is verified and not banned/suspended/deleted
// 2. Student send -> active premium and still follows doctor
// 3. Doctor reply in student chat -> participant doctor only
// 4. Doctor-to-doctor send -> active premium
// 5. Chat is not blocked
// 6. Image <= 5MB, PDF <= 10MB
// 7. No video media
// 8. Warning text is stored on chat for client display
```

---

### `POST /messages/blockUser`
**Auth:** Required

```typescript
{ chatId: string }
```

---

### `POST /messages/deleteChat`
**Auth:** Required

```typescript
{ chatId: string }
// Soft-deletes messages; admin references retained
```

---

## 11. Report Functions

### `POST /reports/submit`
**Auth:** Required  
**Rate Limit:** 10 reports per hour

```typescript
{
  targetType: "post" | "comment" | "message" | "profile",
  targetId: string,
  reason: ReportReason,
  description?: string
}
// Server:
// 1. Rejects duplicate reports from the same user for the same target
// 2. Resolves target owner for post/comment/message/profile
// 3. Creates report record
// 4. Increments post reportCount
// 5. If post reportCount >= 5: set post isHidden=true, notify admin (PRIORITY)
// 6. If reason is patient_identity or prescription_misuse: set isPriority=true
// 7. Notify admin
```

---

## 12. Admin Functions [ADMIN ONLY]

All admin functions require: `customClaims.role === "admin"` AND valid 2FA session.

### `POST /admin/approveStudentVerification`
```typescript
{ userId: string }
```

### `POST /admin/rejectStudentVerification`
```typescript
{ userId: string, reason: string }
```

### `POST /admin/approveDoctorVerification`
```typescript
{ userId: string }
// Sets verified badge, updates doctor profile
```

### `POST /admin/rejectDoctorVerification`
```typescript
{ userId: string, reason: string }
```

### `POST /admin/hidePost`
```typescript
{ postId: string, reason: string }
```

### `POST /admin/restorePost`
```typescript
{ postId: string }
// Resets report count, sets isHidden=false
```

### `POST /admin/deletePost`
```typescript
{ postId: string, reason: string }
// Hard-deletes; audit logged
```

### `POST /admin/warnUser`
```typescript
{ userId: string, reason: string }
// Increments warningCount, sends notification
```

### `POST /admin/suspendUser`
```typescript
{ userId: string, reason: string, durationDays: number }
```

### `POST /admin/banUser`
```typescript
{ userId: string, reason: string }
// Permanent ban; revokes auth
```

### `POST /admin/activateEmergencyLock`
```typescript
{ reason: string }
// Sets appConfig/global.emergencyLockMode = true
// Force-invalidates all non-admin sessions
// Logs audit entry
```

### `POST /admin/deactivateEmergencyLock`
```typescript
{ reason: string }
```

### `POST /admin/viewChatMessages` [SENSITIVE]
```typescript
{ chatId: string, reason: string }
// Logs audit entry BEFORE returning data
// Returns full message list with media signed URLs
```

### `POST /admin/approveQuizQuestion`
```typescript
{ questionId: string }
```

### `POST /admin/getSignedVerificationDoc` [SENSITIVE]
```typescript
{ userId: string, docType: "studentId" | "councilProof" | "govId" }
// Logs audit entry BEFORE returning URL
// Returns 15-minute signed URL
```

---

## 13. Notification Functions

### `POST /notifications/updateFcmToken`
**Auth:** Required

```typescript
{ fcmToken: string }
```

All other notifications are triggered internally by other Cloud Functions — not public endpoints.

---

## 14. Analytics Functions (Scheduled)

### `analytics/computeDailyStats` (Pub/Sub Trigger, daily 00:05 IST)
Aggregates daily stats into `appAnalytics/daily_{date}`. No sensitive user data included.

---

## 15. Deletion Functions

### `POST /deletion/requestAccountDeletion`
**Auth:** Required

```typescript
{ type: "account_delete" | "full_data_deletion", reason?: string }
// Creates deletionRequests record
// For account_delete: immediately disables auth, clears sessions, anonymizes public profile
// For full_data_deletion: goes to admin queue
```

### `POST /admin/processDataDeletion` [ADMIN ONLY]
```typescript
{ requestId: string, action: "approve" | "reject", note?: string }
```
