import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { SignJWT, jwtVerify } from 'jose';
import speakeasy from 'speakeasy';
import { admin, getAdminDb } from '../../../../../lib/firebase-admin';

const db = getAdminDb();

const verifyTotpSchema = z.object({
  totp: z.string().length(6).regex(/^\d+$/),
  sessionToken: z.string(),
});

const SESSION_DURATION_MINUTES = 15;

export async function POST(req: NextRequest) {
  const jwtSecretValue = process.env.JWT_SECRET;
  if (!jwtSecretValue) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CONFIG_ERROR',
          message: 'Admin authentication is not configured on the server.',
        },
      },
      { status: 500 }
    );
  }

  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  const userAgent = req.headers.get('user-agent') || 'unknown';

  let body: { totp: string; sessionToken: string };
  try {
    body = verifyTotpSchema.parse(await req.json());
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_INPUT', message: 'Invalid input' } },
      { status: 400 }
    );
  }

  // Verify intermediate session token
  const JWT_SECRET = new TextEncoder().encode(jwtSecretValue);

  let payload: { uid: string; email: string; step: string };
  try {
    const { payload: p } = await jwtVerify(body.sessionToken, JWT_SECRET);
    if (
      typeof p.uid !== 'string' ||
      typeof p.email !== 'string' ||
      typeof p.step !== 'string'
    ) {
      throw new Error('Invalid session payload');
    }

    payload = {
      uid: p.uid,
      email: p.email,
      step: p.step,
    };

    if (payload.step !== 'credentials_verified') {
      throw new Error('Invalid step');
    }
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_SESSION', message: 'Session expired. Please login again.' } },
      { status: 401 }
    );
  }

  const uid = payload.uid;

  // Get admin TOTP secret from Firestore (stored encrypted at rest by Google)
  const adminConfigSnap = await db.doc(`adminConfig/${uid}`).get();
  if (!adminConfigSnap.exists) {
    return NextResponse.json(
      { success: false, error: { code: 'CONFIG_NOT_FOUND', message: 'Admin 2FA not configured' } },
      { status: 500 }
    );
  }

  const totpSecret = adminConfigSnap.data()?.totpSecret;
  if (typeof totpSecret !== 'string' || totpSecret.length == 0) {
    return NextResponse.json(
      { success: false, error: { code: 'CONFIG_NOT_FOUND', message: 'Admin 2FA secret is missing' } },
      { status: 500 }
    );
  }

  // Verify TOTP code
  const isValid = speakeasy.totp.verify({
    secret: totpSecret,
    encoding: 'base32',
    token: body.totp,
    window: 1, // Allow 30-second drift on either side
  });

  if (!isValid) {
    // Log failed 2FA attempt
    await db.collection('auditLogs').add({
      adminId: uid,
      action: 'admin_2fa_failed',
      targetType: 'system',
      ipAddress: ip,
      deviceInfo: userAgent,
      sessionId: null,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      { success: false, error: { code: 'INVALID_TOTP', message: 'Invalid 2FA code. Please try again.' } },
      { status: 401 }
    );
  }

  // TOTP verified - create full admin session
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MINUTES * 60 * 1000);

  // Store session in Firestore
  await db.doc(`adminSessions/${sessionId}`).set({
    id: sessionId,
    adminId: uid,
    ipAddress: ip,
    deviceInfo: userAgent,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
    expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
    isActive: true,
    twoFactorVerified: true,
  });

  // Create full session JWT
  const fullJwt = await new SignJWT({
    uid,
    email: payload.email,
    role: 'admin',
    sessionId,
    twoFactorVerified: true,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_MINUTES}m`)
    .sign(JWT_SECRET);

  // Audit log
  await db.collection('auditLogs').add({
    adminId: uid,
    action: 'admin_login_success',
    targetType: 'system',
    ipAddress: ip,
    deviceInfo: userAgent,
    sessionId,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    metadata: { sessionExpiry: expiresAt.toISOString() },
  });

  // Set HTTP-only session cookie
  const response = NextResponse.json({
    success: true,
    data: { sessionId, expiresAt: expiresAt.toISOString() },
  });

  response.cookies.set('vv_admin_session', fullJwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: SESSION_DURATION_MINUTES * 60,
    path: '/',
  });

  // Send login alert to backup contact (implement via SendGrid or similar)
  // await sendLoginAlert(uid, ip, userAgent, expiresAt);

  return response;
}
