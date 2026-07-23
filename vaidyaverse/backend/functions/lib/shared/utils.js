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
exports.ReportReasonSchema = exports.LanguageSchema = exports.YearLevelSchema = exports.PostCategorySchema = void 0;
exports.writeAuditLog = writeAuditLog;
exports.getSuperAdminUserId = getSuperAdminUserId;
exports.notifyAdmin = notifyAdmin;
exports.checkEmergencyLock = checkEmergencyLock;
exports.verifyAdminAuth = verifyAdminAuth;
exports.sendNotification = sendNotification;
exports.getTodayIST = getTodayIST;
exports.getNextMondayIST = getNextMondayIST;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const db = admin.firestore();
// ============================================================
// WRITE AUDIT LOG (immutable server-side only)
// ============================================================
async function writeAuditLog(params) {
    await db.collection('auditLogs').add({
        ...params,
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
}
function getSuperAdminUserId() {
    return process.env.ADMIN_USER_ID || functions.config().admin?.uid || null;
}
async function notifyAdmin(params) {
    const adminUserId = getSuperAdminUserId();
    if (!adminUserId) {
        functions.logger.warn('Super Admin notification skipped: ADMIN_USER_ID is not configured');
        return;
    }
    await sendNotification({
        userId: adminUserId,
        ...params,
    });
}
// ============================================================
// CHECK EMERGENCY LOCK
// ============================================================
async function checkEmergencyLock() {
    const config = await db.doc('appConfig/global').get();
    if (!config.exists)
        return false;
    return config.data()?.emergencyLockMode === true;
}
// ============================================================
// VERIFY ADMIN SESSION
// ============================================================
async function verifyAdminAuth(context) {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    if (context.auth.token.role !== 'admin') {
        throw new functions.https.HttpsError('permission-denied', 'Admin access required');
    }
    // Check session is valid and 2FA verified
    const sessions = await db
        .collection('adminSessions')
        .where('adminId', '==', context.auth.uid)
        .where('isActive', '==', true)
        .where('twoFactorVerified', '==', true)
        .where('expiresAt', '>', admin.firestore.Timestamp.now())
        .orderBy('expiresAt', 'desc')
        .limit(1)
        .get();
    if (sessions.empty) {
        throw new functions.https.HttpsError('unauthenticated', 'No valid admin session. Please login with 2FA.');
    }
    return { uid: context.auth.uid, sessionId: sessions.docs[0].id };
}
// ============================================================
// SEND FCM NOTIFICATION
// ============================================================
async function sendNotification(params) {
    const userDoc = await db.doc(`users/${params.userId}`).get();
    const fcmToken = userDoc.data()?.fcmToken;
    // Store notification in Firestore
    await db.collection(`notifications/${params.userId}/items`).add({
        type: params.type,
        title: params.title,
        body: params.body,
        data: params.data || {},
        isRead: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // Send push if FCM token exists
    if (fcmToken) {
        try {
            await admin.messaging().send({
                token: fcmToken,
                notification: { title: params.title, body: params.body },
                data: params.data || {},
                android: {
                    notification: {
                        channelId: 'vaidyaverse_main',
                        priority: 'high',
                    },
                },
            });
        }
        catch (error) {
            functions.logger.warn('FCM send failed', { userId: params.userId, error });
        }
    }
}
// ============================================================
// VALIDATION SCHEMAS
// ============================================================
exports.PostCategorySchema = zod_1.z.enum([
    'Kayachikitsa',
    'Panchakarma',
    'Dravyaguna',
    'Rog_Nidana',
    'Shalya_Tantra',
    'Shalakya_Tantra',
    'Bala_Roga',
    'Stri_Roga',
    'Skin',
    'Digestive',
    'Lifestyle',
    'Herbs',
    'General_Clinical',
]);
exports.YearLevelSchema = zod_1.z.enum([
    'bams-year1',
    'bams-year2',
    'bams-year3',
    'bams-year4',
    'bams-year5',
    'md-year1',
    'md-year2',
    'md-year3',
    'intern',
    'diploma',
    'general',
]);
exports.LanguageSchema = zod_1.z.enum(['en', 'hi']);
exports.ReportReasonSchema = zod_1.z.enum([
    'patient_identity',
    'wrong_info',
    'fake_doctor',
    'abusive',
    'spam',
    'harassment',
    'sensitive_media',
    'prescription_misuse',
    'copyright',
    'other',
]);
// ============================================================
// IST DATE HELPERS
// ============================================================
function getTodayIST() {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    return ist.toISOString().split('T')[0];
}
function getNextMondayIST() {
    const now = new Date();
    const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
    const day = ist.getDay(); // 0=Sun, 1=Mon
    const daysUntilMonday = day === 0 ? 1 : 8 - day;
    const nextMonday = new Date(ist);
    nextMonday.setDate(ist.getDate() + daysUntilMonday);
    nextMonday.setHours(0, 0, 0, 0);
    // Convert back to UTC
    return new Date(nextMonday.getTime() - 5.5 * 60 * 60 * 1000);
}
//# sourceMappingURL=utils.js.map