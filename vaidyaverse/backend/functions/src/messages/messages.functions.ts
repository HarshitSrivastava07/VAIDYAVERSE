import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { checkEmergencyLock } from '../shared/utils';

const db = admin.firestore();

const chatEducationalWarning =
  'This chat is for educational interaction only. Do not share emergency, personal, or highly sensitive medical information. Messages may be reviewed by the Super Admin for safety, moderation, and legal compliance.';

async function assertAccountCanUseMessaging(userId: string): Promise<void> {
  const userSnap = await db.doc(`users/${userId}`).get();
  const user = userSnap.data();

  if (!userSnap.exists || user?.isDeleted || user?.isBanned || user?.isSuspended) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'This account cannot use messaging'
    );
  }
}

async function hasActivePremium(userId: string): Promise<boolean> {
  const userSnap = await db.doc(`users/${userId}`).get();
  const user = userSnap.data();
  const status = user?.premiumStatus;
  const expiryMillis = user?.premiumExpiry?.toMillis?.() || 0;

  return (
    (status === 'active' || status === 'trial_active') &&
    expiryMillis > Date.now()
  );
}

async function assertActivePremium(userId: string): Promise<void> {
  if (!(await hasActivePremium(userId))) {
    throw new functions.https.HttpsError('permission-denied', 'Active premium account required');
  }
}

async function assertVerifiedDoctor(doctorId: string): Promise<void> {
  const doctorSnap = await db.doc(`doctorProfiles/${doctorId}`).get();
  if (!doctorSnap.exists || doctorSnap.data()?.isVerified !== true) {
    throw new functions.https.HttpsError('not-found', 'Verified doctor not found');
  }
}

async function assertStudentFollowsDoctor(studentId: string, doctorId: string): Promise<void> {
  const followSnap = await db.doc(`follows/${studentId}_${doctorId}`).get();
  if (!followSnap.exists) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Students can message only doctors they follow'
    );
  }
}

function getChatType(chat: admin.firestore.DocumentData): 'student_doctor' | 'doctor_doctor' {
  if (chat.type === 'doctor_doctor') return 'doctor_doctor';
  return 'student_doctor';
}

function assertMediaPathBelongsToChat(chatId: string, mediaPath?: string): void {
  if (!mediaPath) {
    return;
  }

  const expectedPrefix = `chatMedia/${chatId}/`;
  if (!mediaPath.startsWith(expectedPrefix) || mediaPath.includes('..')) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Attachment path does not belong to this chat'
    );
  }
}

async function assertCanSendInChat(
  context: functions.https.CallableContext,
  chat: admin.firestore.DocumentData
): Promise<'student_doctor' | 'doctor_doctor'> {
  if (!context.auth || context.auth.token.verified !== true) {
    throw new functions.https.HttpsError('permission-denied', 'Verified account required');
  }

  const userId = context.auth.uid;
  const role = context.auth.token.role;
  const participantIds: string[] = chat.participantIds || [];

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
    } else if (role === 'doctor') {
      if (chat.doctorId !== userId) {
        throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
      }
    } else {
      throw new functions.https.HttpsError('permission-denied', 'Unsupported messaging role');
    }
  } else {
    if (role !== 'doctor' || !participantIds.includes(userId)) {
      throw new functions.https.HttpsError('permission-denied', 'Doctor messaging only');
    }
    await assertActivePremium(userId);
  }

  return chatType;
}

export const startDoctorChat = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.verified !== true) {
      throw new functions.https.HttpsError('permission-denied', 'Verified account required');
    }

    const locked = await checkEmergencyLock();
    if (locked) {
      throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }

    const { doctorId } = z.object({ doctorId: z.string().min(5) }).parse(data);
    const userId = context.auth.uid;
    const role = context.auth.token.role;

    await assertAccountCanUseMessaging(userId);
    await assertActivePremium(userId);

    let chatId: string;
    let chatPayload: Record<string, unknown>;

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
    } else if (role === 'doctor') {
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
    } else {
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
      } else {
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

export const sendMessage = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const locked = await checkEmergencyLock();
    if (locked) {
      throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }

    const payload = z.object({
      chatId: z.string().min(3),
      text: z.string().max(2000).optional(),
      mediaPath: z.string().optional(),
      mediaType: z.enum(['image', 'pdf']).optional(),
      mediaSize: z.number().max(10 * 1024 * 1024).optional(),
    }).parse(data);

    if (!payload.text && !payload.mediaPath) {
      throw new functions.https.HttpsError('invalid-argument', 'Message text or media is required');
    }
    if (payload.mediaPath && (!payload.mediaType || !payload.mediaSize)) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Message attachments require media type and size'
      );
    }
    assertMediaPathBelongsToChat(payload.chatId, payload.mediaPath);

    if (payload.mediaType === 'image' && (payload.mediaSize || 0) > 5 * 1024 * 1024) {
      throw new functions.https.HttpsError('invalid-argument', 'Images must be 5 MB or smaller');
    }

    const chatRef = db.doc(`chats/${payload.chatId}`);
    const chatSnap = await chatRef.get();
    if (!chatSnap.exists) {
      throw new functions.https.HttpsError('permission-denied', 'Chat access denied');
    }

    const chat = chatSnap.data()!;
    const chatType = await assertCanSendInChat(context, chat);
    const participantIds: string[] = chat.participantIds || [];
    const chatUpdates: Record<string, unknown> = {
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
    } else {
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
        senderId: context.auth!.uid,
        senderRole: context.auth!.token.role,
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

export const blockUserInChat = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { chatId } = z.object({ chatId: z.string().min(3) }).parse(data);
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

export const deleteChat = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }

    const { chatId } = z.object({ chatId: z.string().min(3) }).parse(data);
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
