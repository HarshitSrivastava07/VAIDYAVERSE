import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { z } from 'zod';
import { google } from 'googleapis';
import { checkEmergencyLock, sendNotification } from '../shared/utils';

const db = admin.firestore();

// Google Play Android Publisher API
const androidPublisher = google.androidpublisher('v3');

function getGooglePlayAuth() {
  return new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/androidpublisher'],
  });
}

// ============================================================
// VERIFY PREMIUM PURCHASE
// CRITICAL SECURITY: This is the ONLY function that activates premium.
// Never trust client-side purchase status.
// ============================================================

const PACKAGE_NAME = 'in.vaidyaverse.app';

const premiumProductIdsByRole: Record<string, Set<string>> = {
  student: new Set(['student_premium_monthly', 'student_premium_yearly']),
  doctor: new Set(['doctor_premium_monthly', 'doctor_premium_yearly']),
};

const boostProductIdByPlan: Record<string, string> = {
  '1d': 'boost_1d',
  '5d': 'boost_5d',
  '7d': 'boost_7d',
  '15d': 'boost_15d',
};

export const verifyPremiumPurchase = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    if (
      context.auth.token.verified !== true ||
      (context.auth.token.role !== 'student' && context.auth.token.role !== 'doctor')
    ) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Verified student or doctor account required'
      );
    }

    const locked = await checkEmergencyLock();
    if (locked) {
      throw new functions.https.HttpsError('unavailable', 'Payments are temporarily paused');
    }

    const { purchaseToken, productId, packageName } = z
      .object({
        purchaseToken: z.string().min(10),
        productId: z.string(),
        packageName: z.string(),
      })
      .parse(data);

    if (packageName !== PACKAGE_NAME) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid package name');
    }
    if (!premiumProductIdsByRole[context.auth.token.role]?.has(productId)) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Premium product does not match this account role'
      );
    }

    const userId = context.auth.uid;

    // Check if token already used (prevent replay attacks)
    const existingPayment = await db
      .collection('payments')
      .where('purchaseToken', '==', purchaseToken)
      .limit(1)
      .get();

    if (!existingPayment.empty) {
      throw new functions.https.HttpsError(
        'already-exists',
        'Purchase token already processed'
      );
    }

    try {
      // Verify with Google Play API
      const authClient = getGooglePlayAuth();
      google.options({ auth: authClient });

      const response = await androidPublisher.purchases.subscriptions.get({
        packageName,
        subscriptionId: productId,
        token: purchaseToken,
      });

      const subscription = response.data;

      if (!subscription) {
        throw new functions.https.HttpsError('not-found', 'Subscription not found');
      }

      // Check subscription is valid
      const expiryTimeMs = parseInt(subscription.expiryTimeMillis || '0');
      const now = Date.now();

      if (expiryTimeMs < now) {
        throw new functions.https.HttpsError('failed-precondition', 'Subscription has expired');
      }

      // Determine plan type and trial status
      const isTrialPurchase = subscription.paymentState === 2; // PaymentState 2 = free trial
      const planType = productId.includes('yearly') ? 'yearly' : 'monthly';

      const premiumStatus = isTrialPurchase ? 'trial_active' : 'active';
      const premiumExpiry = admin.firestore.Timestamp.fromMillis(expiryTimeMs);

      // Check trial eligibility (tied to verified identity)
      const userSnap = await db.doc(`users/${userId}`).get();
      if (!userSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'User profile not found');
      }
      const userData = userSnap.data()!;

      if (isTrialPurchase) {
        const trialKey = planType === 'monthly' ? 'trialUsedMonthly' : 'trialUsedYearly';
        const otherTrialKey = planType === 'monthly' ? 'trialUsedYearly' : 'trialUsedMonthly';

        if (userData[trialKey] || userData[otherTrialKey]) {
          // Trial already used — this shouldn't happen if Google Play is configured correctly
          // But we reject it server-side as a safety measure
          functions.logger.warn('Trial already used for this identity', { userId, productId });
          throw new functions.https.HttpsError(
            'failed-precondition',
            'Free trial has already been used for this identity'
          );
        }
      }

      // Create payment record
      const paymentRef = db.collection('payments').doc();
      const batch = db.batch();

      batch.set(paymentRef, {
        id: paymentRef.id,
        userId,
        type: 'premium',
        planType,
        purchaseToken,
        orderId: subscription.orderId || '',
        packageName,
        productId,
        status: premiumStatus,
        amount: 0, // Will be updated by webhook
        currency: 'INR',
        verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
        verifiedBy: 'backend_function',
        premiumActivatedAt: admin.firestore.FieldValue.serverTimestamp(),
        premiumExpiresAt: premiumExpiry,
        boostId: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Update user premium status
      const userUpdates: Record<string, unknown> = {
        premiumStatus,
        premiumPlan: planType,
        premiumExpiry,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      if (isTrialPurchase) {
        const trialKey = planType === 'monthly' ? 'trialUsedMonthly' : 'trialUsedYearly';
        userUpdates[trialKey] = true;
      }

      const userRecord = await admin.auth().getUser(userId);
      // Set custom claim for premium (faster client-side check).
      // Actual enforcement still reads server-side payment/user state.
      await admin.auth().setCustomUserClaims(userId, {
        ...userRecord.customClaims,
        premium: true,
        premiumExpiry: expiryTimeMs,
      });

      batch.update(db.doc(`users/${userId}`), userUpdates);
      await batch.commit();

      // Notify user
      await sendNotification({
        userId,
        type: 'premium_activated',
        title: isTrialPurchase ? 'Free Trial Activated! 🎉' : 'Premium Activated! 🎉',
        body: isTrialPurchase
          ? 'Your 7-day free trial has started. Enjoy premium features!'
          : `Your ${planType} premium subscription is now active!`,
        data: { type: 'premium_activated' },
      });

      return {
        success: true,
        data: {
          premiumStatus,
          planType,
          premiumExpiry: expiryTimeMs,
          isTrial: isTrialPurchase,
        },
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      functions.logger.error('Google Play verification failed', { error: errorMessage, userId });

      if (error instanceof functions.https.HttpsError) throw error;

      throw new functions.https.HttpsError(
        'internal',
        'Payment verification failed. Please contact support if payment was charged.'
      );
    }
  });

// ============================================================
// GOOGLE PLAY WEBHOOK (Pub/Sub)
// Handles subscription lifecycle events
// ============================================================

export const handleGooglePlayWebhook = functions
  .region('asia-south1')
  .pubsub.topic('google-play-billing')
  .onPublish(async (message) => {
    const data = message.json;

    if (!data?.subscriptionNotification) {
      functions.logger.info('Non-subscription webhook received, ignoring');
      return;
    }

    const notification = data.subscriptionNotification;
    const { purchaseToken, notificationType } = notification;

    // Notification types:
    // 1=RECOVERED, 2=RENEWED, 3=CANCELED, 4=PURCHASED, 5=ON_HOLD, 6=IN_GRACE_PERIOD,
    // 7=RESTARTED, 12=EXPIRED, 13=REVOKED, 20=PAUSED

    // Find user by purchase token
    const paymentQuery = await db
      .collection('payments')
      .where('purchaseToken', '==', purchaseToken)
      .limit(1)
      .get();

    if (paymentQuery.empty) {
      functions.logger.warn('No payment found for purchase token');
      return;
    }

    const paymentDoc = paymentQuery.docs[0];
    const payment = paymentDoc.data();
    const userId = payment.userId;

    let newStatus: string;
    let premiumActive = true;

    switch (notificationType) {
      case 2: // RENEWED
      case 1: // RECOVERED
        newStatus = 'active';
        premiumActive = true;
        break;
      case 3: // CANCELED
        newStatus = 'cancelled';
        premiumActive = true; // Still active until expiry
        break;
      case 12: // EXPIRED
      case 13: // REVOKED
        newStatus = 'expired';
        premiumActive = false;
        break;
      case 5: // ON_HOLD
        newStatus = 'payment_failed';
        premiumActive = false;
        break;
      default:
        functions.logger.info('Unhandled notification type', { notificationType });
        return;
    }

    const batch = db.batch();

    // Update payment record
    batch.update(paymentDoc.ref, {
      status: newStatus,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Update user premium status
    const userUpdate: Record<string, unknown> = {
      premiumStatus: premiumActive ? 'active' : 'locked',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (!premiumActive) {
      userUpdate.premiumExpiry = null;
    }

    batch.update(db.doc(`users/${userId}`), userUpdate);

    await batch.commit();

    // Update custom claims
    const userRecord = await admin.auth().getUser(userId);
    await admin.auth().setCustomUserClaims(userId, {
      ...userRecord.customClaims,
      premium: premiumActive,
    });

    // Notify user if premium locked
    if (!premiumActive) {
      await sendNotification({
        userId,
        type: 'premium_locked',
        title: 'Premium Access Locked',
        body: 'Your premium subscription has ended. Renew to continue premium features.',
        data: { type: 'premium_locked' },
      });
    }

    functions.logger.info('Webhook processed', { userId, newStatus, notificationType });
  });

// ============================================================
// VERIFY BOOST PURCHASE
// ============================================================

export const verifyBoostPurchase = functions
  .region('asia-south1')
  .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor' || !context.auth.token.verified) {
      throw new functions.https.HttpsError('permission-denied', 'Verified doctor required');
    }

    const locked = await checkEmergencyLock();
    if (locked) {
      throw new functions.https.HttpsError('unavailable', 'Platform temporarily locked');
    }

    const { purchaseToken, productId, packageName, boostId } = z
      .object({
        purchaseToken: z.string().min(10),
        productId: z.string(),
        packageName: z.string(),
        boostId: z.string(),
      })
      .parse(data);

    if (packageName !== PACKAGE_NAME) {
      throw new functions.https.HttpsError('invalid-argument', 'Invalid package name');
    }

    // Verify boost is in "approved" state
    const boostSnap = await db.doc(`boosts/${boostId}`).get();
    if (!boostSnap.exists) {
      throw new functions.https.HttpsError('not-found', 'Boost not found');
    }

    const boost = boostSnap.data()!;

    if (boost.doctorId !== context.auth.uid) {
      throw new functions.https.HttpsError('permission-denied', 'Not your boost');
    }

    if (boost.status !== 'pending_payment' && boost.status !== 'approved') {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Boost must be approved by admin before payment'
      );
    }
    if (boostProductIdByPlan[boost.plan] !== productId) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Boost product does not match the approved boost plan'
      );
    }

    const existingPayment = await db
      .collection('payments')
      .where('purchaseToken', '==', purchaseToken)
      .limit(1)
      .get();

    if (!existingPayment.empty) {
      throw new functions.https.HttpsError(
        'already-exists',
        'Purchase token already processed'
      );
    }

    // Verify one-time purchase with Google Play
    const authClient = getGooglePlayAuth();
    google.options({ auth: authClient });

    const response = await androidPublisher.purchases.products.get({
      packageName,
      productId,
      token: purchaseToken,
    });

    const product = response.data;

    if (product.purchaseState !== 0) {
      // 0 = Purchased
      throw new functions.https.HttpsError('failed-precondition', 'Purchase not valid');
    }

    // Calculate boost duration
    const planDays: Record<string, number> = {
      boost_1d: 1,
      boost_5d: 5,
      boost_7d: 7,
      boost_15d: 15,
    };

    const days = planDays[productId] || 1;
    const startsAt = admin.firestore.Timestamp.now();
    const expiresAt = admin.firestore.Timestamp.fromMillis(
      Date.now() + days * 24 * 60 * 60 * 1000
    );

    // Create payment record and activate boost
    const paymentRef = db.collection('payments').doc();
    const batch = db.batch();

    batch.set(paymentRef, {
      id: paymentRef.id,
      userId: context.auth.uid,
      type: 'boost',
      planType: productId,
      purchaseToken,
      orderId: product.orderId || '',
      packageName,
      productId,
      status: 'active',
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      verifiedBy: 'backend_function',
      boostId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    batch.update(db.doc(`boosts/${boostId}`), {
      status: 'active',
      paidAt: admin.firestore.FieldValue.serverTimestamp(),
      paymentId: paymentRef.id,
      startsAt,
      expiresAt,
    });

    // Activate boost on the post
    batch.update(db.doc(`posts/${boost.postId}`), {
      isBoosted: true,
      boostId,
      boostExpiry: expiresAt,
    });

    await batch.commit();

    return {
      success: true,
      data: {
        boostId,
        startsAt: startsAt.toMillis(),
        expiresAt: expiresAt.toMillis(),
        days,
      },
    };
  });
