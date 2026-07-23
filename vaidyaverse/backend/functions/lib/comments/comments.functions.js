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
exports.deleteComment = exports.createComment = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
exports.createComment = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
        throw new functions.https.HttpsError('permission-denied', 'Verified account required');
    }
    const locked = await (0, utils_1.checkEmergencyLock)();
    if (locked) {
        throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }
    const { postId, text, parentCommentId } = zod_1.z.object({
        postId: zod_1.z.string().min(3),
        text: zod_1.z.string().min(1).max(1000),
        parentCommentId: zod_1.z.string().optional(),
    }).parse(data);
    const postSnap = await db.doc(`posts/${postId}`).get();
    if (!postSnap.exists || postSnap.data()?.isHidden || postSnap.data()?.deletedAt) {
        throw new functions.https.HttpsError('not-found', 'Post not found');
    }
    if (parentCommentId && context.auth.token.role !== 'doctor') {
        throw new functions.https.HttpsError('permission-denied', 'Only doctors can reply to comments');
    }
    const commentRef = db.collection('comments').doc();
    const userSnap = await db.doc(`users/${context.auth.uid}`).get();
    const user = userSnap.data() || {};
    await db.runTransaction(async (tx) => {
        tx.set(commentRef, {
            id: commentRef.id,
            postId,
            authorId: context.auth.uid,
            authorName: user.displayName || 'VaidyaVerse User',
            authorRole: context.auth.token.role,
            authorIsVerified: context.auth.token.verified === true,
            text,
            parentCommentId: parentCommentId || null,
            reportCount: 0,
            isHidden: false,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            deletedAt: null,
        });
        tx.update(db.doc(`posts/${postId}`), {
            commentCount: admin.firestore.FieldValue.increment(1),
        });
    });
    const post = postSnap.data();
    if (parentCommentId) {
        const parentSnap = await db.doc(`comments/${parentCommentId}`).get();
        const parent = parentSnap.data();
        if (parent?.authorId) {
            await (0, utils_1.sendNotification)({
                userId: parent.authorId,
                type: 'comment_reply',
                title: 'Doctor replied to your comment',
                body: post.caseTitle || 'A doctor replied to your question.',
                data: { postId, commentId: commentRef.id },
            });
        }
    }
    return { success: true, data: { commentId: commentRef.id } };
});
exports.deleteComment = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    const { commentId } = zod_1.z.object({ commentId: zod_1.z.string().min(3) }).parse(data);
    const commentSnap = await db.doc(`comments/${commentId}`).get();
    if (!commentSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Comment not found');
    }
    const comment = commentSnap.data();
    const postSnap = await db.doc(`posts/${comment.postId}`).get();
    const isAuthor = comment.authorId === context.auth.uid;
    const isPostOwner = postSnap.data()?.authorId === context.auth.uid;
    const isAdmin = context.auth.token.role === 'admin';
    if (!isAuthor && !isPostOwner && !isAdmin) {
        throw new functions.https.HttpsError('permission-denied', 'Not allowed to delete this comment');
    }
    await db.doc(`comments/${commentId}`).update({
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        isHidden: true,
    });
    await db.doc(`posts/${comment.postId}`).update({
        commentCount: admin.firestore.FieldValue.increment(-1),
    });
    return { success: true };
});
//# sourceMappingURL=comments.functions.js.map