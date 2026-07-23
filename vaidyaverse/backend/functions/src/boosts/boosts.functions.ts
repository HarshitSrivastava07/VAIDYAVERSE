import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { checkEmergencyLock, sendNotification, verifyAdminAuth, writeAuditLog } from '../shared/utils';

const db = admin.firestore();

const boostPlanMap: Record<string, { days: number; pricePaise: number }> = {
  '1d': { days: 1, pricePaise: 900 },
  '5d': { days: 5, pricePaise: 3900 },
  '7d': { days: 7, pricePaise: 9900 },
  '15d': { days: 15, pricePaise: 19900 },
};

export const requestBoost = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor' || !context.auth.token.verified) {
      throw new functions.https.HttpsError('permission-denied', 'Verified doctor required');
    }

    const locked = await checkEmergencyLock();
    if (locked) {
      throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }

    const { postId, plan } = z.object({
      postId: z.string().min(3),
      plan: z.enum(['1d', '5d', '7d', '15d']),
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
      await sendNotification({
        userId: adminUserId,
        type: 'boost_request',
        title: 'New boost request',
        body: `A doctor requested a ${plan} boost.`,
        data: { boostId: boostRef.id, postId },
      });
    }

    return { success: true, data: { boostId: boostRef.id, status: 'requested' } };
  });

export const adminRejectBoost = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { boostId, reason } = z.object({
      boostId: z.string().min(3),
      reason: z.string().min(10),
    }).parse(data);

    const boostSnap = await db.doc(`boosts/${boostId}`).get();
    if (!boostSnap.exists) {
      throw new functions.https.HttpsError('not-found', 'Boost not found');
    }

    const boost = boostSnap.data()!;
    await db.doc(`boosts/${boostId}`).update({
      status: 'rejected',
      rejectedAt: admin.firestore.FieldValue.serverTimestamp(),
      rejectionReason: reason,
    });

    await sendNotification({
      userId: boost.doctorId,
      type: 'boost_rejected',
      title: 'Boost request rejected',
      body: reason,
      data: { boostId },
    });

    await writeAuditLog({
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
