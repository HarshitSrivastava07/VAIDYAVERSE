import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { verifyAdminAuth, writeAuditLog, sendNotification } from '../shared/utils';

const db = admin.firestore();

// ============================================================
// APPROVE STUDENT VERIFICATION
// ============================================================

export const adminApproveStudentVerification = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { userId } = z.object({ userId: z.string() }).parse(data);

    const batch = db.batch();
    batch.update(db.doc(`users/${userId}`), {
      verificationStatus: 'approved',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    batch.update(db.doc(`studentProfiles/${userId}`), {
      approvedAt: admin.firestore.FieldValue.serverTimestamp(),
      approvedBy: adminSession.uid,
    });
    await batch.commit();

    // Set custom claim
    const userRecord = await admin.auth().getUser(userId);
    await admin.auth().setCustomUserClaims(userId, {
      ...userRecord.customClaims,
      verified: true,
      role: 'student',
    });

    // Notify student
    await sendNotification({
      userId,
      type: 'verification_approved',
      title: 'Verification Approved! ✅',
      body: 'Your student account has been verified. You now have full access to VaidyaVerse.',
      data: { type: 'verification_approved' },
    });

    // Audit log
    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'student_verification_approved',
      targetType: 'user',
      targetId: userId,
      targetUserId: userId,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });

// ============================================================
// REJECT STUDENT VERIFICATION
// ============================================================

export const adminRejectStudentVerification = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { userId, reason } = z
      .object({ userId: z.string(), reason: z.string().min(20) })
      .parse(data);

    await db.doc(`users/${userId}`).update({
      verificationStatus: 'rejected',
      verificationRejectionReason: reason,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await sendNotification({
      userId,
      type: 'verification_rejected',
      title: 'Verification Update',
      body: `Your verification could not be approved: ${reason}. Please resubmit with correct documents.`,
      data: { type: 'verification_rejected' },
    });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'student_verification_rejected',
      targetType: 'user',
      targetId: userId,
      targetUserId: userId,
      reason,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });

// ============================================================
// APPROVE DOCTOR VERIFICATION
// ============================================================

export const adminApproveDoctorVerification = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { userId } = z.object({ userId: z.string() }).parse(data);

    const batch = db.batch();
    batch.update(db.doc(`users/${userId}`), {
      verificationStatus: 'approved',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    batch.update(db.doc(`doctorProfiles/${userId}`), {
      isVerified: true,
      verifiedBadge: true,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      verifiedBy: adminSession.uid,
    });
    await batch.commit();

    // Set custom claim
    const userRecord = await admin.auth().getUser(userId);
    await admin.auth().setCustomUserClaims(userId, {
      ...userRecord.customClaims,
      verified: true,
      role: 'doctor',
    });

    await sendNotification({
      userId,
      type: 'verification_approved',
      title: 'Doctor Verification Approved! 🎉',
      body: 'You are now a verified doctor on VaidyaVerse. Start sharing your knowledge!',
      data: { type: 'doctor_verified' },
    });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'doctor_verification_approved',
      targetType: 'user',
      targetId: userId,
      targetUserId: userId,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });

// ============================================================
// REJECT DOCTOR VERIFICATION
// ============================================================

export const adminRejectDoctorVerification = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { userId, reason } = z
      .object({ userId: z.string(), reason: z.string().min(20) })
      .parse(data);

    await db.doc(`users/${userId}`).update({
      verificationStatus: 'rejected',
      verificationRejectionReason: reason,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await db.doc(`doctorProfiles/${userId}`).update({ rejectionReason: reason });

    await sendNotification({
      userId,
      type: 'verification_rejected',
      title: 'Doctor Verification Update',
      body: reason,
      data: { type: 'doctor_rejected' },
    });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'doctor_verification_rejected',
      targetType: 'user',
      targetId: userId,
      targetUserId: userId,
      reason,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });

// ============================================================
// BAN USER
// ============================================================

export const adminBanUser = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { userId, reason } = z
      .object({ userId: z.string(), reason: z.string().min(10) })
      .parse(data);

    // Disable Firebase Auth account
    await admin.auth().updateUser(userId, { disabled: true });

    // Update Firestore
    await db.doc(`users/${userId}`).update({
      isBanned: true,
      isDeleted: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'user_banned',
      targetType: 'user',
      targetId: userId,
      targetUserId: userId,
      reason,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });

// ============================================================
// ACTIVATE EMERGENCY LOCK MODE
// ============================================================

export const adminActivateEmergencyLock = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { reason } = z.object({ reason: z.string().min(20) }).parse(data);

    await db.doc('appConfig/global').set({
      emergencyLockMode: true,
      emergencyLockReason: reason,
      emergencyLockActivatedAt: admin.firestore.FieldValue.serverTimestamp(),
      emergencyLockActivatedBy: adminSession.uid,
      newPostsAllowed: false,
      newMessagesAllowed: false,
      boostActivationAllowed: false,
      paymentsAllowed: false,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    // Revoke all user sessions (except admin)
    // This forces re-login for all users
    // Firebase doesn't have a "revoke all" — we use a session version increment
    await db.doc('appConfig/sessionConfig').set({
      sessionVersion: admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'emergency_lock_activated',
      targetType: 'system',
      reason,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
      metadata: { severity: 'CRITICAL' },
    });

    functions.logger.warn('EMERGENCY LOCK MODE ACTIVATED', {
      adminId: adminSession.uid,
      reason,
    });

    return { success: true };
  });

// ============================================================
// DEACTIVATE EMERGENCY LOCK MODE
// ============================================================

export const adminDeactivateEmergencyLock = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { reason } = z.object({ reason: z.string().min(20) }).parse(data);

    await db.doc('appConfig/global').update({
      emergencyLockMode: false,
      emergencyLockReason: null,
      newPostsAllowed: true,
      newMessagesAllowed: true,
      boostActivationAllowed: true,
      paymentsAllowed: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'emergency_lock_deactivated',
      targetType: 'system',
      reason,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
    });

    return { success: true };
  });

// ============================================================
// GET SIGNED VERIFICATION DOCUMENT URL (SENSITIVE)
// Requires admin + logs access before returning
// ============================================================

export const adminGetVerificationDocUrl = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { userId, docType } = z
      .object({
        userId: z.string(),
        docType: z.enum(['studentId', 'councilProof', 'govId', 'profilePhoto']),
      })
      .parse(data);

    // LOG FIRST — before accessing document
    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'verification_document_viewed',
      targetType: 'user',
      targetId: userId,
      targetUserId: userId,
      reason: `Admin viewed ${docType} document`,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
      metadata: { docType },
    });

    // Get the storage path
    let storagePath: string | undefined;

    if (docType === 'studentId') {
      const profileSnap = await db.doc(`studentProfiles/${userId}`).get();
      storagePath = profileSnap.data()?.studentIdProofPath;
    } else if (docType === 'councilProof') {
      const profileSnap = await db.doc(`doctorProfiles/${userId}`).get();
      storagePath = profileSnap.data()?.councilProofPath;
    } else if (docType === 'govId') {
      const profileSnap = await db.doc(`doctorProfiles/${userId}`).get();
      storagePath = profileSnap.data()?.governmentIdPath;
    }

    if (!storagePath) {
      throw new functions.https.HttpsError('not-found', 'Document not found');
    }

    // Generate 15-minute signed URL (shorter expiry for sensitive docs)
    const bucket = admin.storage().bucket();
    const [url] = await bucket.file(storagePath).getSignedUrl({
      action: 'read',
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes only
    });

    return { success: true, data: { url, expiresInSeconds: 900 } };
  });

// ============================================================
// VIEW FULL CHAT (ADMIN SENSITIVE)
// ============================================================

export const adminViewChat = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    const adminSession = await verifyAdminAuth(context);

    const { chatId, reason } = z
      .object({ chatId: z.string(), reason: z.string().min(10) })
      .parse(data);

    // LOG FIRST — before accessing messages
    await writeAuditLog({
      adminId: adminSession.uid,
      action: 'admin_chat_review',
      targetType: 'message',
      targetId: chatId,
      reason,
      ipAddress: context.rawRequest?.ip || 'unknown',
      deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
      sessionId: adminSession.sessionId,
      metadata: { chatId, reviewReason: reason },
    });

    // Get messages
    const messagesSnap = await db
      .collection(`chats/${chatId}/messages`)
      .where('deletedAt', '==', null)
      .orderBy('createdAt', 'asc')
      .limit(200)
      .get();

    const messages = messagesSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Mark as reviewed
    await db.doc(`chats/${chatId}`).update({
      adminLastReviewedAt: admin.firestore.FieldValue.serverTimestamp(),
      adminLastReviewedBy: adminSession.uid,
    });

    return { success: true, data: { messages, reviewedAt: new Date().toISOString() } };
  });

// ============================================================
// DAILY ANALYTICS COMPUTATION (Scheduled)
// ============================================================

export const computeDailyAnalytics = functions
  .region('asia-south1')
  .pubsub.schedule('5 18 * * *') // 18:05 UTC = 23:35 IST (just before midnight)
  .timeZone('UTC')
  .onRun(async () => {
    const todayIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    // Count today's new users
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [newStudents, newDoctors, newPosts, completedQuizzes] = await Promise.all([
      db.collection('users')
        .where('role', '==', 'student')
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(oneDayAgo))
        .count()
        .get(),
      db.collection('users')
        .where('role', '==', 'doctor')
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(oneDayAgo))
        .count()
        .get(),
      db.collection('posts')
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(oneDayAgo))
        .where('deletedAt', '==', null)
        .count()
        .get(),
      db.collection('dailyQuizSessions')
        .where('completed', '==', true)
        .where('startedAt', '>=', admin.firestore.Timestamp.fromDate(oneDayAgo))
        .count()
        .get(),
    ]);

    await db.doc(`appAnalytics/daily_${todayIST}`).set({
      date: todayIST,
      newStudents: newStudents.data().count,
      newDoctors: newDoctors.data().count,
      postsCreated: newPosts.data().count,
      quizSessionsCompleted: completedQuizzes.data().count,
      calculatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    functions.logger.info('Daily analytics computed', { date: todayIST });
    return null;
  });

export const adminApproveBoost = functions.region('asia-south1').https.onCall(async (data, context) => {
  const adminSession = await verifyAdminAuth(context);
  const { boostId } = z.object({ boostId: z.string() }).parse(data);

  const boostSnap = await db.doc(`boosts/${boostId}`).get();
  if (!boostSnap.exists) {
    throw new functions.https.HttpsError('not-found', 'Boost not found');
  }
  const boost = boostSnap.data()!;

  await db.doc(`boosts/${boostId}`).update({
    status: 'pending_payment',
    approvedAt: admin.firestore.FieldValue.serverTimestamp(),
    approvedBy: adminSession.uid,
  });

  await sendNotification({
    userId: boost.doctorId,
    type: 'boost_approved',
    title: 'Boost Request Approved! ✅',
    body: 'Your boost request has been approved. You can now complete the payment.',
    data: { boostId, type: 'boost_approved' },
  });

  await writeAuditLog({
    adminId: adminSession.uid,
    action: 'boost_approved',
    targetType: 'boost',
    targetId: boostId,
    targetUserId: boost.doctorId,
    ipAddress: context.rawRequest?.ip || 'unknown',
    deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
    sessionId: adminSession.sessionId,
  });

  return { success: true };
});
