import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { sendNotification } from '../shared/utils';

const db = admin.firestore();

export const toggleFollowDoctor = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'student' || !context.auth.token.verified) {
      throw new functions.https.HttpsError('permission-denied', 'Verified student required');
    }

    const { doctorId, follow } = z.object({
      doctorId: z.string().min(5),
      follow: z.boolean(),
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
          followerId: context.auth!.uid,
          followingId: doctorId,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        tx.update(doctorRef, { followerCount: admin.firestore.FieldValue.increment(1) });
      } else if (!follow && existing.exists) {
        tx.delete(followRef);
        tx.update(doctorRef, { followerCount: admin.firestore.FieldValue.increment(-1) });
      }
    });

    if (follow) {
      await sendNotification({
        userId: doctorId,
        type: 'new_follower',
        title: 'New follower',
        body: 'A verified student followed your doctor profile.',
        data: { followerId: context.auth.uid },
      });
    }

    return { success: true };
  });

export const getFollowingDoctors = functions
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

