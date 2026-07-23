import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { notifyAdmin, YearLevelSchema, LanguageSchema } from '../shared/utils';

const db = admin.firestore();

// ============================================================
// SUBMIT STUDENT VERIFICATION
// ============================================================

export const submitStudentVerification = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'student') {
      throw new functions.https.HttpsError('permission-denied', 'Student account required');
    }

    const schema = z.object({
      fullName: z.string().min(3).max(100),
      course: z.enum(['BAMS', 'MD_Ayurveda', 'Intern', 'Diploma', 'General']),
      collegeName: z.string().min(3).max(200),
      year: z.string(),
      semester: z.string().nullable().optional(),
      studentIdProofPath: z.string().min(5),
      preferredLanguage: LanguageSchema,
      interestAreas: z.array(z.string()).max(10),
      selectedYear: YearLevelSchema,
    });

    const validated = schema.parse(data);
    const userId = context.auth.uid;

    const batch = db.batch();
    batch.set(db.doc(`studentProfiles/${userId}`), {
      userId,
      ...validated,
      submittedAt: admin.firestore.FieldValue.serverTimestamp(),
      approvedAt: null,
      approvedBy: null,
    });
    batch.update(db.doc(`users/${userId}`), {
      verificationStatus: 'pending',
      language: validated.preferredLanguage,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await batch.commit();

    // Notify admin
    notifyAdmin({
      type: 'new_student_verification',
      title: 'New Student Verification',
      body: `${validated.fullName} submitted student verification`,
      data: { userId, type: 'student_verification' },
    }).catch(functions.logger.error);

    return { success: true, data: { verificationStatus: 'pending' } };
  });

// ============================================================
// SUBMIT DOCTOR VERIFICATION
// ============================================================

export const submitDoctorVerification = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor') {
      throw new functions.https.HttpsError('permission-denied', 'Doctor account required');
    }

    const schema = z.object({
      fullName: z.string().min(3).max(100),
      qualification: z.string().min(2).max(200),
      registrationNumber: z.string().min(3).max(100),
      councilProofPath: z.string().min(5),
      governmentIdPath: z.string().nullable().optional(),
      profilePhotoPath: z.string().min(5),
      specialization: z.string().min(3).max(200),
      yearsOfExperience: z.number().min(0).max(60),
      clinicName: z.string().nullable().optional(),
      clinicAddress: z.string().nullable().optional(),
      bio: z.string().max(500).nullable().optional(),
      preferredLanguage: LanguageSchema,
    });

    const validated = schema.parse(data);
    const userId = context.auth.uid;

    const batch = db.batch();
    batch.set(db.doc(`doctorProfiles/${userId}`), {
      userId,
      ...validated,
      isVerified: false,
      verifiedBadge: false,
      verifiedAt: null,
      verifiedBy: null,
      weeklyPostCount: 0,
      weeklyPostResetDate: null,
      totalPostCount: 0,
      followerCount: 0,
      quizContributorBadge: false,
      submittedAt: admin.firestore.FieldValue.serverTimestamp(),
      approvedAt: null,
      rejectionReason: null,
    });
    batch.update(db.doc(`users/${userId}`), {
      verificationStatus: 'pending',
      language: validated.preferredLanguage,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await batch.commit();

    notifyAdmin({
      type: 'new_doctor_verification',
      title: 'New Doctor Verification',
      body: `Dr. ${validated.fullName} submitted doctor verification`,
      data: { userId, type: 'doctor_verification' },
    }).catch(functions.logger.error);

    return { success: true, data: { verificationStatus: 'pending' } };
  });

// ============================================================
// UPDATE QUIZ YEAR LEVEL
// ============================================================

export const updateQuizYearLevel = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'student' || !context.auth.token.verified) {
      throw new functions.https.HttpsError('permission-denied', 'Verified student required');
    }

    const { yearLevel } = z.object({ yearLevel: YearLevelSchema }).parse(data);

    await db.doc(`studentProfiles/${context.auth.uid}`).update({
      selectedYear: yearLevel,
    });

    return { success: true };
  });

// ============================================================
// AUTH TRIGGER: User Created
// ============================================================

export const onUserCreated = functions
  .region('asia-south1')
  .auth.user()
  .onCreate(async (user) => {
    // This is called from signup — we don't know role yet
    // Role is set by the client after auth and passed to Cloud Functions
    await db.doc(`users/${user.uid}`).set({
      id: user.uid,
      role: null, // Set by first Cloud Function call after signup
      email: user.email || null,
      phone: user.phoneNumber || null,
      displayName: user.displayName || '',
      profilePhotoPath: null,
      verificationStatus: 'not_submitted',
      premiumStatus: 'none',
      premiumPlan: null,
      premiumExpiry: null,
      trialUsedMonthly: false,
      trialUsedYearly: false,
      language: 'en',
      isBlocked: false,
      isSuspended: false,
      suspensionExpiry: null,
      warningCount: 0,
      isBanned: false,
      isDeleted: false,
      deletedAt: null,
      fcmToken: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
      consentGivenAt: null,
      trainingDataConsentGiven: false,
    });
  });

// ============================================================
// SET USER ROLE (called immediately after signup)
// ============================================================

export const setUserRole = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { role, trainingDataConsent, displayName, language } = z
      .object({
        role: z.enum(['student', 'doctor']),
        consentGiven: z.literal(true),
        trainingDataConsent: z.boolean(),
        displayName: z.string().min(2).max(100),
        language: LanguageSchema,
      })
      .parse(data);

    const userId = context.auth.uid;

    // Set custom claims
    await admin.auth().setCustomUserClaims(userId, {
      role,
      verified: false,
      premium: false,
    });

    await db.doc(`users/${userId}`).update({
      role,
      displayName,
      language,
      consentGivenAt: admin.firestore.FieldValue.serverTimestamp(),
      trainingDataConsentGiven: trainingDataConsent,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  });

// ============================================================
// UPDATE FCM TOKEN
// ============================================================

export const updateFcmToken = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { fcmToken } = z.object({ fcmToken: z.string() }).parse(data);

    await db.doc(`users/${context.auth.uid}`).update({
      fcmToken,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  });
