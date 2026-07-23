import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { sendNotification, verifyAdminAuth, writeAuditLog } from '../shared/utils';

const db = admin.firestore();

export const requestAccountDeletion = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { type, reason } = z.object({
      type: z.enum(['account_delete', 'full_data_deletion']),
      reason: z.string().max(500).optional(),
    }).parse(data);

    const requestRef = db.collection('deletionRequests').doc();
    await requestRef.set({
      id: requestRef.id,
      userId: context.auth.uid,
      type,
      reason: reason || null,
      status: type === 'account_delete' ? 'completed' : 'pending',
      requestedAt: admin.firestore.FieldValue.serverTimestamp(),
      reviewedAt: null,
      reviewedBy: null,
      completedAt: type === 'account_delete' ? admin.firestore.FieldValue.serverTimestamp() : null,
      adminNote: null,
    });

    if (type === 'account_delete') {
      await admin.auth().updateUser(context.auth.uid, { disabled: true });
      await db.doc(`users/${context.auth.uid}`).set({
        displayName: 'Deleted User',
        profilePhotoPath: null,
        isDeleted: true,
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        premiumStatus: 'locked',
        fcmToken: null,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }

    const adminUserId = process.env.ADMIN_USER_ID || functions.config().admin?.uid;
    if (adminUserId) {
      await sendNotification({
        userId: adminUserId,
        type: 'data_deletion_request',
        title: 'Data deletion request',
        body: `A user submitted ${type}.`,
        data: { requestId: requestRef.id },
      });
    }

    return { success: true, data: { requestId: requestRef.id } };
  });

export const adminProcessDataDeletion = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { requestId, action, note } = z.object({
      requestId: z.string().min(3),
      action: z.enum(['approve', 'reject', 'complete']),
      note: z.string().max(1000).optional(),
    }).parse(data);

    const requestSnap = await db.doc(`deletionRequests/${requestId}`).get();
    if (!requestSnap.exists) {
      throw new functions.https.HttpsError('not-found', 'Deletion request not found');
    }

    const status = action === 'reject' ? 'rejected' : action === 'complete' ? 'completed' : 'approved';
    await db.doc(`deletionRequests/${requestId}`).update({
      status,
      reviewedAt: admin.firestore.FieldValue.serverTimestamp(),
      reviewedBy: adminSession.uid,
      completedAt: action === 'complete' ? admin.firestore.FieldValue.serverTimestamp() : null,
      adminNote: note || null,
    });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: `data_deletion_${status}`,
      targetType: 'user',
      targetId: requestId,
      targetUserId: requestSnap.data()?.userId,
      reason: note || action,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });
