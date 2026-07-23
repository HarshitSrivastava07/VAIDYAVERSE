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
exports.deleteChat = exports.blockUserInChat = exports.sendMessage = exports.startDoctorChat = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
const chatEducationalWarning = 'This chat is for educational interaction only. Do not share emergency, personal, or highly sensitive medical information. Messages may be reviewed by the Super Admin for safety, moderation, and legal compliance.';
async function assertAccountCanUseMessaging(userId) {
    const userSnap = await db.doc(`users/${userId}`).get();
    const user = userSnap.data();
    if (!userSnap.exists || user?.isDeleted || user?.isBanned || user?.isSuspended) {
        throw new functions.https.HttpsError('permission-denied', 'This account cannot use messaging');
    }
}
async function hasActivePremium(userId) {
    const userSnap = await db.doc(`users/${userId}`).get();
    const user = userSnap.data();
    const status = user?.premiumStatus;
    const expiryMillis = user?.premiumExpiry?.toMillis?.() || 0;
    return ((status === 'active' || status === 'trial_active') &&
        expiryMillis > Date.now());
}
async function assertActivePremium(userId) {
    if (!(await hasActivePremium(userId))) {
        throw new functions.https.HttpsError('permission-denied', 'Active premium account required');
    }
}
async function assertVerifiedDoctor(doctorId) {
    const doctorSnap = await db.doc(`doctorProfiles/${doctorId}`).get();
    if (!doctorSnap.exists || doctorSnap.data()?.isVerified !== true) {
        throw new functions.https.HttpsError('not-found', 'Verified doctor not found');
    }
}
async function assertStudentFollowsDoctor(studentId, doctorId) {
    const followSnap = await db.doc(`follows/${studentId}_${doctorId}`).get();
    if (!followSnap.exists) {
        throw new functions.https.HttpsError('permission-denied', 'Students can message only doctors they follow');
    }
}
function getChatType(chat) {
    if (chat.type === 'doctor_doctor')
        return 'doctor_doctor';
    return 'student_doctor';
}
async function assertCanSendInChat(context, chat) {
    if (!context.auth || context.auth.token.verified !== true) {
        throw new functions.https.HttpsError('permission-denied', 'Verified account required');
    }
    const userId = context.auth.uid;
    const role = context.auth.token.role;
    const participantIds = chat.participantIds || [];
    if (!participantIds.includes(userId)) {
        throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
    }
    if (chat.isBlocked) {
        throw new functions.https.HttpsError('failed-precondition', 'This chat is blocked');
    }
    await assertAccountCanUseMessaging(userId);
    const chatType = getChatType(chat);
    if (chatType === 'student_doctor') {
        if (role === 'student') {
            if (chat.studentId !== userId) {
                throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
            }
            await assertActivePremium(userId);
            await assertStudentFollowsDoctor(userId, chat.doctorId);
        }
        else if (role === 'doctor') {
            if (chat.doctorId !== userId) {
                throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
            }
        }
        else {
            throw new functions.https.HttpsError('permission-denied', 'Unsupported messaging role');
        }
    }
    else {
        if (role !== 'doctor' || !participantIds.includes(userId)) {
            throw new functions.https.HttpsError('permission-denied', 'Doctor messaging only');
        }
        await assertActivePremium(userId);
    }
    return chatType;
}
exports.startDoctorChat = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.verified !== true) {
        throw new functions.https.HttpsError('permission-denied', 'Verified account required');
    }
    const locked = await (0, utils_1.checkEmergencyLock)();
    if (locked) {
        throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }
    const { doctorId } = zod_1.z.object({ doctorId: zod_1.z.string().min(5) }).parse(data);
    const userId = context.auth.uid;
    const role = context.auth.token.role;
    await assertAccountCanUseMessaging(userId);
    await assertActivePremium(userId);
    let chatId;
    let chatPayload;
    if (role === 'student') {
        await assertVerifiedDoctor(doctorId);
        await assertStudentFollowsDoctor(userId, doctorId);
        chatId = `student_${userId}_doctor_${doctorId}`;
        chatPayload = {
            id: chatId,
            type: 'student_doctor',
            participantIds: [userId, doctorId],
            studentId: userId,
            doctorId,
            unreadCountStudent: 0,
            unreadCountDoctor: 0,
        };
    }
    else if (role === 'doctor') {
        if (doctorId === userId) {
            throw new functions.https.HttpsError('invalid-argument', 'Cannot start a chat with yourself');
        }
        await assertVerifiedDoctor(userId);
        await assertVerifiedDoctor(doctorId);
        const doctorIds = [userId, doctorId].sort();
        chatId = `doctor_${doctorIds[0]}_${doctorIds[1]}`;
        chatPayload = {
            id: chatId,
            type: 'doctor_doctor',
            participantIds: doctorIds,
            doctorIds,
            unreadCounts: Object.fromEntries(doctorIds.map((id) => [id, 0])),
        };
    }
    else {
        throw new functions.https.HttpsError('permission-denied', 'Unsupported messaging role');
    }
    const chatRef = db.doc(`chats/${chatId}`);
    await db.runTransaction(async (tx) => {
        const chatSnap = await tx.get(chatRef);
        if (!chatSnap.exists) {
            tx.set(chatRef, {
                ...chatPayload,
                isBlocked: false,
                blockedBy: null,
                blockedAt: null,
                deletedFor: [],
                lastMessageText: null,
                lastMessageAt: null,
                lastMessageSenderId: null,
                educationalWarning: chatEducationalWarning,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
        else {
            tx.set(chatRef, {
                deletedFor: admin.firestore.FieldValue.arrayRemove(userId),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            }, { merge: true });
        }
    });
    return {
        success: true,
        data: { chatId, educationalWarning: chatEducationalWarning },
    };
});
exports.sendMessage = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const locked = await (0, utils_1.checkEmergencyLock)();
    if (locked) {
        throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }
    const payload = zod_1.z.object({
        chatId: zod_1.z.string().min(3),
        text: zod_1.z.string().max(2000).optional(),
        mediaPath: zod_1.z.string().optional(),
        mediaType: zod_1.z.enum(['image', 'pdf']).optional(),
        mediaSize: zod_1.z.number().max(10 * 1024 * 1024).optional(),
    }).parse(data);
    if (!payload.text && !payload.mediaPath) {
        throw new functions.https.HttpsError('invalid-argument', 'Message text or media is required');
    }
    if (payload.mediaPath && (!payload.mediaType || !payload.mediaSize)) {
        throw new functions.https.HttpsError('invalid-argument', 'Message attachments require media type and size');
    }
    if (payload.mediaType === 'image' && (payload.mediaSize || 0) > 5 * 1024 * 1024) {
        throw new functions.https.HttpsError('invalid-argument', 'Images must be 5 MB or smaller');
    }
    const chatRef = db.doc(`chats/${payload.chatId}`);
    const chatSnap = await chatRef.get();
    if (!chatSnap.exists) {
        throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
    }
    const chat = chatSnap.data();
    const chatType = await assertCanSendInChat(context, chat);
    const participantIds = chat.participantIds || [];
    const chatUpdates = {
        lastMessageText: payload.text || '[Attachment]',
        lastMessageAt: admin.firestore.FieldValue.serverTimestamp(),
        lastMessageSenderId: context.auth.uid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    if (chatType === 'student_doctor') {
        chatUpdates.unreadCountStudent = chat.studentId === context.auth.uid
            ? chat.unreadCountStudent || 0
            : admin.firestore.FieldValue.increment(1);
        chatUpdates.unreadCountDoctor = chat.doctorId === context.auth.uid
            ? chat.unreadCountDoctor || 0
            : admin.firestore.FieldValue.increment(1);
    }
    else {
        for (const participantId of participantIds) {
            if (participantId !== context.auth.uid) {
                chatUpdates[`unreadCounts.${participantId}`] = admin.firestore.FieldValue.increment(1);
            }
        }
    }
    const messageRef = chatRef.collection('messages').doc();
    await db.runTransaction(async (tx) => {
        tx.set(messageRef, {
            id: messageRef.id,
            chatId: payload.chatId,
            senderId: context.auth.uid,
            senderRole: context.auth.token.role,
            text: payload.text || null,
            mediaPath: payload.mediaPath || null,
            mediaType: payload.mediaType || null,
            mediaSize: payload.mediaSize || null,
            reportCount: 0,
            isReported: false,
            isReviewedByAdmin: false,
            adminReviewedBy: null,
            adminReviewReason: null,
            reviewedAt: null,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            deletedAt: null,
        });
        tx.update(chatRef, chatUpdates);
    });
    return { success: true, data: { messageId: messageRef.id } };
});
exports.blockUserInChat = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { chatId } = zod_1.z.object({ chatId: zod_1.z.string().min(3) }).parse(data);
    const chatRef = db.doc(`chats/${chatId}`);
    const chatSnap = await chatRef.get();
    if (!chatSnap.exists || !chatSnap.data()?.participantIds?.includes(context.auth.uid)) {
        throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
    }
    await chatRef.update({
        isBlocked: true,
        blockedBy: context.auth.uid,
        blockedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { success: true };
});
exports.deleteChat = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { chatId } = zod_1.z.object({ chatId: zod_1.z.string().min(3) }).parse(data);
    const chatRef = db.doc(`chats/${chatId}`);
    const chatSnap = await chatRef.get();
    if (!chatSnap.exists || !chatSnap.data()?.participantIds?.includes(context.auth.uid)) {
        throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
    }
    await chatRef.set({
        deletedFor: admin.firestore.FieldValue.arrayUnion(context.auth.uid),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return { success: true };
});
//# sourceMappingURL=messages.functions.js.map