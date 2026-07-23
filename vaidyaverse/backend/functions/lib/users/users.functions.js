"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateFcmToken = exports.setUserRole = exports.onUserCreated = exports.updateQuizYearLevel = exports.submitDoctorVerification = exports.submitStudentVerification = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
// ============================================================
// SUBMIT STUDENT VERIFICATION
// ============================================================
exports.submitStudentVerification = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'student') {
        throw new functions.https.HttpsError('permission-denied', 'Student account required');
    }
    const schema = zod_1.z.object({
        fullName: zod_1.z.string().min(3).max(100),
        course: zod_1.z.enum(['BAMS', 'MD_Ayurveda', 'Intern', 'Diploma', 'General']),
        collegeName: zod_1.z.string().min(3).max(200),
        year: zod_1.z.string(),
        semester: zod_1.z.string().nullable().optional(),
        studentIdProofPath: zod_1.z.string().min(5),
        preferredLanguage: utils_1.LanguageSchema,
        interestAreas: zod_1.z.array(zod_1.z.string()).max(10),
        selectedYear: utils_1.YearLevelSchema,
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
    (0, utils_1.notifyAdmin)({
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
exports.submitDoctorVerification = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor') {
        throw new functions.https.HttpsError('permission-denied', 'Doctor account required');
    }
    const schema = zod_1.z.object({
        fullName: zod_1.z.string().min(3).max(100),
        qualification: zod_1.z.string().min(2).max(200),
        registrationNumber: zod_1.z.string().min(3).max(100),
        councilProofPath: zod_1.z.string().min(5),
        governmentIdPath: zod_1.z.string().nullable().optional(),
        profilePhotoPath: zod_1.z.string().min(5),
        specialization: zod_1.z.string().min(3).max(200),
        yearsOfExperience: zod_1.z.number().min(0).max(60),
        clinicName: zod_1.z.string().nullable().optional(),
        clinicAddress: zod_1.z.string().nullable().optional(),
        bio: zod_1.z.string().max(500).nullable().optional(),
        preferredLanguage: utils_1.LanguageSchema,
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
    (0, utils_1.notifyAdmin)({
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
exports.updateQuizYearLevel = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'student' || !context.auth.token.verified) {
        throw new functions.https.HttpsError('permission-denied', 'Verified student required');
    }
    const { yearLevel } = zod_1.z.object({ yearLevel: utils_1.YearLevelSchema }).parse(data);
    await db.doc(`studentProfiles/${context.auth.uid}`).update({
        selectedYear: yearLevel,
    });
    return { success: true };
});
// ============================================================
// AUTH TRIGGER: User Created
// ============================================================
exports.onUserCreated = functions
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
exports.setUserRole = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { role, trainingDataConsent, displayName, language } = zod_1.z
        .object({
        role: zod_1.z.enum(['student', 'doctor']),
        consentGiven: zod_1.z.literal(true),
        trainingDataConsent: zod_1.z.boolean(),
        displayName: zod_1.z.string().min(2).max(100),
        language: utils_1.LanguageSchema,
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
exports.updateFcmToken = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { fcmToken } = zod_1.z.object({ fcmToken: zod_1.z.string() }).parse(data);
    await db.doc(`users/${context.auth.uid}`).update({
        fcmToken,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { success: true };
});
//# sourceMappingURL=users.functions.js.map