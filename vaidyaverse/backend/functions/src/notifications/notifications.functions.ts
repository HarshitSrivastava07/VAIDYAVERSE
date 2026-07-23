import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';

const db = admin.firestore();

export const markNotificationRead = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { notificationId } = z.object({ notificationId: z.string().min(3) }).parse(data);
    await db.doc(`notifications/${context.auth.uid}/items/${notificationId}`).update({
      isRead: true,
      readAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  });

export const markAllNotificationsRead = functions
  .region('asia-south1')
  .https.onCall(async (_data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const unread = await db
      .collection(`notifications/${context.auth.uid}/items`)
      .where('isRead', '==', false)
      .limit(100)
      .get();

    const batch = db.batch();
    unread.docs.forEach((doc) => {
      batch.update(doc.ref, {
        isRead: true,
        readAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });
    await batch.commit();

    return { success: true, data: { updated: unread.size } };
  });

