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
exports.getFollowingDoctors = exports.toggleFollowDoctor = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
exports.toggleFollowDoctor = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'student' || !context.auth.token.verified) {
        throw new functions.https.HttpsError('permission-denied', 'Verified student required');
    }
    const { doctorId, follow } = zod_1.z.object({
        doctorId: zod_1.z.string().min(5),
        follow: zod_1.z.boolean(),
    }).parse(data);
    const doctorSnap = await db.doc(`doctorProfiles/${doctorId}`).get();
    if (!doctorSnap.exists || doctorSnap.data()?.isVerified !== true) {
        throw new functions.https.HttpsError('not-found', 'Verified doctor not found');
    }
    const followId = `${context.auth.uid}_${doctorId}`;
    const followRef = db.doc(`follows/${followId}`);
    const doctorRef = db.doc(`doctorProfiles/${doctorId}`);
    await db.runTransaction(async (tx) => {
        const existing = await tx.get(followRef);
        if (follow && !existing.exists) {
            tx.set(followRef, {
                id: followId,
                followerId: context.auth.uid,
                followingId: doctorId,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            tx.update(doctorRef, { followerCount: admin.firestore.FieldValue.increment(1) });
        }
        else if (!follow && existing.exists) {
            tx.delete(followRef);
            tx.update(doctorRef, { followerCount: admin.firestore.FieldValue.increment(-1) });
        }
    });
    if (follow) {
        await (0, utils_1.sendNotification)({
            userId: doctorId,
            type: 'new_follower',
            title: 'New follower',
            body: 'A verified student followed your doctor profile.',
            data: { followerId: context.auth.uid },
        });
    }
    return { success: true };
});
exports.getFollowingDoctors = functions
    .region('asia-south1')
    .https.onCall(async (_data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const followsSnap = await db
        .collection('follows')
        .where('followerId', '==', context.auth.uid)
        .get();
    return {
        success: true,
        data: {
            doctorIds: followsSnap.docs.map((doc) => doc.data().followingId),
        },
    };
});
//# sourceMappingURL=follows.functions.js.map