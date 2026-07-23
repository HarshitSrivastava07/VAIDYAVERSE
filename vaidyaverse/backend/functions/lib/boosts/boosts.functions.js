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
exports.adminRejectBoost = exports.requestBoost = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
const boostPlanMap = {
    '1d': { days: 1, pricePaise: 900 },
    '5d': { days: 5, pricePaise: 3900 },
    '7d': { days: 7, pricePaise: 9900 },
    '15d': { days: 15, pricePaise: 19900 },
};
exports.requestBoost = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor' || !context.auth.token.verified) {
        throw new functions.https.HttpsError('permission-denied', 'Verified doctor required');
    }
    const locked = await (0, utils_1.checkEmergencyLock)();
    if (locked) {
        throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }
    const { postId, plan } = zod_1.z.object({
        postId: zod_1.z.string().min(3),
        plan: zod_1.z.enum(['1d', '5d', '7d', '15d']),
    }).parse(data);
    const postSnap = await db.doc(`posts/${postId}`).get();
    if (!postSnap.exists || postSnap.data()?.authorId !== context.auth.uid) {
        throw new functions.https.HttpsError('permission-denied', 'Boost can only be requested for your own post');
    }
    if (postSnap.data()?.isHidden || (postSnap.data()?.reportCount || 0) > 0) {
        throw new functions.https.HttpsError('failed-precondition', 'Reported or hidden posts require admin review before boost');
    }
    const boostRef = db.collection('boosts').doc();
    await boostRef.set({
        id: boostRef.id,
        postId,
        doctorId: context.auth.uid,
        plan,
        planPrice: boostPlanMap[plan].pricePaise,
        status: 'requested',
        requestedAt: admin.firestore.FieldValue.serverTimestamp(),
        approvedAt: null,
        approvedBy: null,
        rejectedAt: null,
        rejectionReason: null,
        paidAt: null,
        paymentId: null,
        startsAt: null,
        expiresAt: null,
        remainingHours: null,
        reachCount: 0,
    });
    const adminUserId = process.env.ADMIN_USER_ID || functions.config().admin?.uid;
    if (adminUserId) {
        await (0, utils_1.sendNotification)({
            userId: adminUserId,
            type: 'boost_request',
            title: 'New boost request',
            body: `A doctor requested a ${plan} boost.`,
            data: { boostId: boostRef.id, postId },
        });
    }
    return { success: true, data: { boostId: boostRef.id, status: 'requested' } };
});
exports.adminRejectBoost = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    const adminSession = await (0, utils_1.verifyAdminAuth)(context);
    const { boostId, reason } = zod_1.z.object({
        boostId: zod_1.z.string().min(3),
        reason: zod_1.z.string().min(10),
    }).parse(data);
    const boostSnap = await db.doc(`boosts/${boostId}`).get();
    if (!boostSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Boost not found');
    }
    const boost = boostSnap.data();
    await db.doc(`boosts/${boostId}`).update({
        status: 'rejected',
        rejectedAt: admin.firestore.FieldValue.serverTimestamp(),
        rejectionReason: reason,
    });
    await (0, utils_1.sendNotification)({
        userId: boost.doctorId,
        type: 'boost_rejected',
        title: 'Boost request rejected',
        body: reason,
        data: { boostId },
    });
    await (0, utils_1.writeAuditLog)({
        adminId: adminSession.uid,
        action: 'boost_rejected',
        targetType: 'boost',
        targetId: boostId,
        targetUserId: boost.doctorId,
        reason,
        ipAddress: context.rawRequest?.ip || 'unknown',
        deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
        sessionId: adminSession.sessionId,
    });
    return { success: true };
});
//# sourceMappingURL=boosts.functions.js.map