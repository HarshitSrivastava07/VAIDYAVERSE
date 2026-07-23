import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';

const db = admin.firestore();

export const setAdminClaim = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const configuredAdminUid = process.env.ADMIN_USER_ID || functions.config().admin?.uid;

    if (!configuredAdminUid) {
      throw new functions.https.HttpsError('failed-precondition', 'ADMIN_USER_ID is not configured');
    }

    if (!context.auth || context.auth.uid !== configuredAdminUid) {
      throw new functions.https.HttpsError('permission-denied', 'Super Admin seed user required');
    }

    const { uid } = z.object({ uid: z.string().min(5) }).parse(data);

    await admin.auth().setCustomUserClaims(uid, {
      role: 'admin',
      verified: true,
      premium: false,
    });

    await db.collection('auditLogs').add({
      adminId: context.auth.uid,
      action: 'admin_claim_seeded',
      targetType: 'user',
      targetId: uid,
      targetUserId: uid,
      reason: 'Manual Super Admin seeding',
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: 'callable',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true };
  });

