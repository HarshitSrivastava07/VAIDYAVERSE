import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

const db = admin.firestore();

export const expireBoosts = functions
  .region('asia-south1')
  .pubsub.schedule('*/15 * * * *')
  .timeZone('UTC')
  .onRun(async () => {
    const now = admin.firestore.Timestamp.now();
    const expiredBoosts = await db
      .collection('boosts')
      .where('status', '==', 'active')
      .where('expiresAt', '<=', now)
      .limit(100)
      .get();

    const batch = db.batch();
    expiredBoosts.docs.forEach((doc) => {
      const boost = doc.data();
      batch.update(doc.ref, { status: 'expired', remainingHours: 0 });
      if (boost.postId) {
        batch.update(db.doc(`posts/${boost.postId}`), {
          isBoosted: false,
          boostId: null,
          boostExpiry: null,
        });
      }
    });

    await batch.commit();
    return null;
  });

