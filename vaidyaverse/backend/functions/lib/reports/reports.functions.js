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
exports.adminResolveReport = exports.submitReport = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
// ============================================================
// SUBMIT REPORT
// ============================================================
const SubmitReportSchema = zod_1.z.object({
    targetType: zod_1.z.enum(['post', 'comment', 'message', 'profile']),
    targetId: zod_1.z.string(),
    reason: utils_1.ReportReasonSchema,
    description: zod_1.z.string().max(500).optional(),
});
async function resolveReportTargetOwner(targetType, targetId) {
    if (targetType === 'post') {
        const postSnap = await db.doc(`posts/${targetId}`).get();
        if (!postSnap.exists) {
            throw new functions.https.HttpsError('not-found', 'Post not found');
        }
        return postSnap.data()?.authorId || '';
    }
    if (targetType === 'comment') {
        const commentSnap = await db.doc(`comments/${targetId}`).get();
        if (!commentSnap.exists) {
            throw new functions.https.HttpsError('not-found', 'Comment not found');
        }
        return commentSnap.data()?.authorId || '';
    }
    if (targetType === 'message') {
        const [chatId, messageId] = targetId.split('/');
        if (!chatId || !messageId) {
            throw new functions.https.HttpsError('invalid-argument', 'Message reports must use targetId "chatId/messageId"');
        }
        const messageSnap = await db.doc(`chats/${chatId}/messages/${messageId}`).get();
        if (!messageSnap.exists) {
            throw new functions.https.HttpsError('not-found', 'Message not found');
        }
        return messageSnap.data()?.senderId || '';
    }
    const profileSnap = await db.doc(`users/${targetId}`).get();
    if (!profileSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Profile not found');
    }
    return targetId;
}
exports.submitReport = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const locked = await (0, utils_1.checkEmergencyLock)();
    if (locked) {
        throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }
    let validated;
    try {
        validated = SubmitReportSchema.parse(data);
    }
    catch {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid report data');
    }
    const reporterId = context.auth.uid;
    const targetOwnerId = await resolveReportTargetOwner(validated.targetType, validated.targetId);
    if (targetOwnerId === reporterId) {
        throw new functions.https.HttpsError('failed-precondition', 'You cannot report your own content');
    }
    const reportId = [
        reporterId,
        validated.targetType,
        validated.targetId.replace(/[/\\]/g, '_'),
    ].join('_');
    const reportRef = db.collection('reports').doc(reportId);
    const existingReport = await reportRef.get();
    if (existingReport.exists) {
        throw new functions.https.HttpsError('already-exists', 'You have already reported this item');
    }
    // Priority: patient_identity and prescription_misuse
    const isPriority = validated.reason === 'patient_identity' || validated.reason === 'prescription_misuse';
    // Create report
    await reportRef.set({
        id: reportRef.id,
        reportedByUserId: reporterId,
        targetType: validated.targetType,
        targetId: validated.targetId,
        targetOwnerId,
        reason: validated.reason,
        description: validated.description || null,
        isPriority,
        status: 'pending',
        adminNote: null,
        resolvedBy: null,
        adminAction: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        resolvedAt: null,
    });
    // If reporting a post: check auto-hide threshold
    if (validated.targetType === 'post') {
        await db.runTransaction(async (tx) => {
            const postRef = db.doc(`posts/${validated.targetId}`);
            const postSnap = await tx.get(postRef);
            if (!postSnap.exists)
                return;
            const currentCount = postSnap.data()?.reportCount || 0;
            const newCount = currentCount + 1;
            const updates = {
                reportCount: newCount,
            };
            // AUTO-HIDE at 5 reports
            if (newCount >= 5 && !postSnap.data()?.isHidden) {
                updates.isHidden = true;
                updates.hiddenReason = 'auto_hide_5_reports';
                updates.hiddenAt = admin.firestore.FieldValue.serverTimestamp();
                updates.hiddenBy = 'auto';
                // Notify doctor
                (0, utils_1.sendNotification)({
                    userId: postSnap.data()?.authorId,
                    type: 'post_reported',
                    title: 'Post Hidden for Review',
                    body: 'Your post has been temporarily hidden due to multiple reports and is under review.',
                    data: { postId: validated.targetId },
                }).catch(functions.logger.error);
            }
            tx.update(postRef, updates);
        });
    }
    // Notify admin
    (0, utils_1.notifyAdmin)({
        type: 'new_report',
        title: isPriority ? 'Priority Report' : 'New Report',
        body: `${validated.reason} reported on ${validated.targetType}`,
        data: { reportId: reportRef.id, targetType: validated.targetType, isPriority: String(isPriority) },
    }).catch(functions.logger.error);
    return { success: true };
});
// ============================================================
// ADMIN RESOLVE REPORT
// ============================================================
exports.adminResolveReport = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    const adminSession = await (0, utils_1.verifyAdminAuth)(context);
    const { reportId, action, reason } = zod_1.z
        .object({
        reportId: zod_1.z.string(),
        action: zod_1.z.enum([
            'restore',
            'keep_hidden',
            'delete',
            'warn_user',
            'suspend_user',
            'ban_user',
            'false_report',
            'escalate',
        ]),
        reason: zod_1.z.string().min(10),
    })
        .parse(data);
    const reportSnap = await db.doc(`reports/${reportId}`).get();
    if (!reportSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Report not found');
    }
    const report = reportSnap.data();
    const batch = db.batch();
    // Update report status
    batch.update(db.doc(`reports/${reportId}`), {
        status: 'resolved',
        adminNote: reason,
        resolvedBy: adminSession.uid,
        adminAction: action,
        resolvedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // Handle action
    if (report.targetType === 'post') {
        const postRef = db.doc(`posts/${report.targetId}`);
        if (action === 'restore') {
            batch.update(postRef, {
                isHidden: false,
                hiddenReason: null,
                hiddenAt: null,
                hiddenBy: null,
                reportCount: 0, // Reset count after admin review
            });
        }
        else if (action === 'delete') {
            batch.update(postRef, {
                deletedAt: admin.firestore.FieldValue.serverTimestamp(),
                isHidden: true,
            });
        }
    }
    await batch.commit();
    await (0, utils_1.writeAuditLog)({
        adminId: adminSession.uid,
        action: `report_${action}`,
        targetType: report.targetType,
        targetId: report.targetId,
        targetUserId: report.targetOwnerId,
        reason,
        ipAddress: context.rawRequest?.ip || 'unknown',
        deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
        sessionId: adminSession.sessionId,
        metadata: { reportId, reportReason: report.reason },
    });
    return { success: true };
});
//# sourceMappingURL=reports.functions.js.map