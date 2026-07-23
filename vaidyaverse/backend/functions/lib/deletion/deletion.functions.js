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
exports.adminProcessDataDeletion = exports.requestAccountDeletion = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
exports.requestAccountDeletion = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { type, reason } = zod_1.z.object({
        type: zod_1.z.enum(['account_delete', 'full_data_deletion']),
        reason: zod_1.z.string().max(500).optional(),
    }).parse(data);
    const requestRef = db.collection('deletionRequests').doc();
    await requestRef.set({
        id: requestRef.id,
        userId: context.auth.uid,
        type,
        reason: reason || null,
        status: type === 'account_delete' ? 'completed' : 'pending',
        requestedAt: admin.firestore.FieldValue.serverTimestamp(),
        reviewedAt: null,
        reviewedBy: null,
        completedAt: type === 'account_delete' ? admin.firestore.FieldValue.serverTimestamp() : null,
        adminNote: null,
    });
    if (type === 'account_delete') {
        await admin.auth().updateUser(context.auth.uid, { disabled: true });
        await db.doc(`users/${context.auth.uid}`).set({
            displayName: 'Deleted User',
            profilePhotoPath: null,
            isDeleted: true,
            deletedAt: admin.firestore.FieldValue.serverTimestamp(),
            premiumStatus: 'locked',
            fcmToken: null,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
    }
    const adminUserId = process.env.ADMIN_USER_ID || functions.config().admin?.uid;
    if (adminUserId) {
        await (0, utils_1.sendNotification)({
            userId: adminUserId,
            type: 'data_deletion_request',
            title: 'Data deletion request',
            body: `A user submitted ${type}.`,
            data: { requestId: requestRef.id },
        });
    }
    return { success: true, data: { requestId: requestRef.id } };
});
exports.adminProcessDataDeletion = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'admin') {
        throw new functions.https.HttpsError('permission-denied', 'Admin required');
    }
    const { requestId, action, note } = zod_1.z.object({
        requestId: zod_1.z.string().min(3),
        action: zod_1.z.enum(['approve', 'reject', 'complete']),
        note: zod_1.z.string().max(1000).optional(),
    }).parse(data);
    const requestSnap = await db.doc(`deletionRequests/${requestId}`).get();
    if (!requestSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Deletion request not found');
    }
    const status = action === 'reject' ? 'rejected' : action === 'complete' ? 'completed' : 'approved';
    await db.doc(`deletionRequests/${requestId}`).update({
        status,
        reviewedAt: admin.firestore.FieldValue.serverTimestamp(),
        reviewedBy: context.auth.uid,
        completedAt: action === 'complete' ? admin.firestore.FieldValue.serverTimestamp() : null,
        adminNote: note || null,
    });
    await (0, utils_1.writeAuditLog)({
        adminId: context.auth.uid,
        action: `data_deletion_${status}`,
        targetType: 'user',
        targetId: requestId,
        targetUserId: requestSnap.data()?.userId,
        reason: note || action,
        ipAddress: context.rawRequest?.ip || 'unknown',
        deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
        sessionId: 'callable',
    });
    return { success: true };
});
//# sourceMappingURL=deletion.functions.js.map