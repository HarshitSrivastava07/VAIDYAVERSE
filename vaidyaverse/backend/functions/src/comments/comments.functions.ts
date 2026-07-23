import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { checkEmergencyLock, sendNotification } from '../shared/utils';

const db = admin.firestore();

export const createComment = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
      throw new functions.https.HttpsError('permission-denied', 'Verified account required');
    }

    const locked = await checkEmergencyLock();
    if (locked) {
      throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }

    const { postId, text, parentCommentId } = z.object({
      postId: z.string().min(3),
      text: z.string().min(1).max(1000),
      parentCommentId: z.string().optional(),
    }).parse(data);

    const postSnap = await db.doc(`posts/${postId}`).get();
    if (!postSnap.exists || postSnap.data()?.isHidden || postSnap.data()?.deletedAt) {
      throw new functions.https.HttpsError('not-found', 'Post not found');
    }

    const post = postSnap.data()!;
    let parentComment: admin.firestore.DocumentData | null = null;

    if (parentCommentId) {
      if (context.auth.token.role !== 'doctor') {
        throw new functions.https.HttpsError(
          'permission-denied',
          'Only doctors can reply to comments'
        );
      }

      if (post.authorId !== context.auth.uid) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'Only the post author can reply to comments on this post'
        );
      }

      const parentSnap = await db.doc(`comments/${parentCommentId}`).get();
      if (
        !parentSnap.exists ||
        parentSnap.data()?.postId !== postId ||
        parentSnap.data()?.isHidden ||
        parentSnap.data()?.deletedAt
      ) {
        throw new functions.https.HttpsError('not-found', 'Parent comment not found');
      }

      parentComment = parentSnap.data()!;
    }

    const commentRef = db.collection('comments').doc();
    const userSnap = await db.doc(`users/${context.auth.uid}`).get();
    const user = userSnap.data() || {};

    await db.runTransaction(async (tx) => {
      tx.set(commentRef, {
        id: commentRef.id,
        postId,
        authorId: context.auth!.uid,
        authorName: user.displayName || 'VaidyaVerse User',
        authorRole: context.auth!.token.role,
        authorIsVerified: context.auth!.token.verified === true,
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

    if (parentComment?.authorId) {
      await sendNotification({
        userId: parentComment.authorId,
        type: 'comment_reply',
        title: 'Doctor replied to your comment',
        body: post.caseTitle || 'A doctor replied to your question.',
        data: { postId, commentId: commentRef.id },
      });
    }

    return { success: true, data: { commentId: commentRef.id } };
  });

export const deleteComment = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { commentId } = z.object({ commentId: z.string().min(3) }).parse(data);
    const commentSnap = await db.doc(`comments/${commentId}`).get();
    if (!commentSnap.exists) {
      throw new functions.https.HttpsError('not-found', 'Comment not found');
    }

    const comment = commentSnap.data()!;
    const postSnap = await db.doc(`posts/${comment.postId}`).get();
    if (!postSnap.exists) {
      throw new functions.https.HttpsError('not-found', 'Post not found');
    }

    const isAuthor = comment.authorId === context.auth.uid;
    const isPostOwner = postSnap.data()?.authorId === context.auth.uid;
    const isAdmin = context.auth.token.role === 'admin';

    if (!isAuthor && !isPostOwner && !isAdmin) {
      throw new functions.https.HttpsError('permission-denied', 'Not allowed to delete this comment');
    }

    const commentRef = db.doc(`comments/${commentId}`);
    const postRef = db.doc(`posts/${comment.postId}`);

    await db.runTransaction(async (tx) => {
      const currentCommentSnap = await tx.get(commentRef);
      const currentPostSnap = await tx.get(postRef);

      if (!currentCommentSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Comment not found');
      }

      const currentComment = currentCommentSnap.data()!;
      if (currentComment.deletedAt || currentComment.isHidden) {
        return;
      }

      tx.update(commentRef, {
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        isHidden: true,
      });

      const currentCommentCount = Number(currentPostSnap.data()?.commentCount || 0);
      tx.update(postRef, {
        commentCount: Math.max(0, currentCommentCount - 1),
      });
    });

    return { success: true };
  });
