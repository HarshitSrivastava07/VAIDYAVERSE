import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { z } from 'zod';
import { SignJWT } from 'jose';
import { admin, getAdminAuth, getAdminDb } from '../../../../../lib/firebase-admin';

const db = getAdminDb();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const FAILED_ATTEMPTS_LIMIT = 5;
const LOCKOUT_MINUTES = 30;

export async function POST(req: NextRequest) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const jwtSecretValue = process.env.JWT_SECRET;
  const localAdminPassword = process.env.LOCAL_ADMIN_PASSWORD;
  const localDevelopmentAuth =
    process.env.NODE_ENV !== 'production' &&
    process.env.ENABLE_LOCAL_ADMIN_AUTH === 'true';
  const firebaseApiKey =
    process.env.FIREBASE_WEB_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  if (
    !adminEmail ||
    !jwtSecretValue ||
    (localDevelopmentAuth ? !localAdminPassword : !firebaseApiKey)
  ) {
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

  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
  const userAgent = req.headers.get('user-agent') || 'unknown';

  // Parse and validate input
  let body: { email: string; password: string };
  try {
    body = loginSchema.parse(await req.json());
  } catch {
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_INPUT', message: 'Invalid input' } },
      { status: 400 }
    );
  }

  if (localDevelopmentAuth) {
    const emailMatches = body.email.toLowerCase() === adminEmail.toLowerCase();
    const passwordMatches = secureStringEqual(
      body.password,
      localAdminPassword!,
    );

    if (!emailMatches || !passwordMatches) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid credentials',
          },
        },
        { status: 401 },
      );
    }

    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const jwtSecret = new TextEncoder().encode(jwtSecretValue);
    const sessionJwt = await new SignJWT({
      uid: 'local-super-admin',
      email: adminEmail,
      role: 'admin',
      sessionId,
      twoFactorVerified: true,
      localDevelopmentSession: true,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('15m')
      .sign(jwtSecret);

    const response = NextResponse.json({
      success: true,
      data: {
        requiresTOTP: false,
        sessionId,
        expiresAt: expiresAt.toISOString(),
      },
    });

    response.cookies.set('vv_admin_session', sessionJwt, {
      httpOnly: true,
      secure: false,
      sameSite: 'strict',
      maxAge: 15 * 60,
      path: '/',
    });

    return response;
  }

  // Security: only accept admin email
  if (body.email.toLowerCase() !== adminEmail.toLowerCase()) {
    // Log failed attempt (wrong email) - don't reveal it's wrong email
    await logFailedAttempt(ip, userAgent, 'wrong_credentials');
    return NextResponse.json(
      { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } },
      { status: 401 }
    );
  }

  // Check lockout
  const lockoutRef = db.collection('adminLoginAttempts').doc(ip.replace(/[.:]/g, '_'));
  const lockoutSnap = await lockoutRef.get();

  if (lockoutSnap.exists) {
    const attemptData = lockoutSnap.data()!;
    const lockedUntil = attemptData.lockedUntil?.toDate();

    if (lockedUntil && lockedUntil > new Date()) {
      await logFailedAttempt(ip, userAgent, 'account_locked');
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'ACCOUNT_LOCKED',
            message: `Account locked. Try again after ${lockedUntil.toLocaleTimeString()}`,
          },
        },
        { status: 429 }
      );
    }
  }

  // Verify password using Firebase Auth (sign in)
  try {
    // Firebase Admin doesn't support email/password sign-in directly
    // We use Firebase Auth REST API for verification
    const authRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${firebaseApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: body.email,
          password: body.password,
          returnSecureToken: true,
        }),
      }
    );

    if (!authRes.ok) {
      // Increment failed attempts
      await incrementFailedAttempts(lockoutRef, ip, userAgent);
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_CREDENTIALS', message: 'Invalid credentials' } },
        { status: 401 }
      );
    }

    const authData = await authRes.json();
    const uid = authData.localId;

    // Verify admin custom claim
    const userRecord = await getAdminAuth().getUser(uid);
    if (userRecord.customClaims?.role !== 'admin') {
      await logAuditLog(uid, 'admin_login_unauthorized', ip, userAgent);
      return NextResponse.json(
        { success: false, error: { code: 'NOT_ADMIN', message: 'Unauthorized' } },
        { status: 403 }
      );
    }

    // Reset failed attempts
    await lockoutRef.delete();

    // Create intermediate session token (before TOTP verification)
    const JWT_SECRET = new TextEncoder().encode(jwtSecretValue);
    const sessionToken = await new SignJWT({
      uid,
      email: body.email,
      step: 'credentials_verified',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('5m') // Short-lived - only for TOTP step
      .sign(JWT_SECRET);

    // Log credentials step (not full login yet)
    await logAuditLog(uid, 'admin_login_step1_success', ip, userAgent);

    return NextResponse.json({
      success: true,
      data: { sessionToken, requiresTOTP: true },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Authentication failed' } },
      { status: 500 }
    );
  }
}

function secureStringEqual(value: string, expected: string) {
  const valueBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expected);

  return (
    valueBuffer.length === expectedBuffer.length &&
    timingSafeEqual(valueBuffer, expectedBuffer)
  );
}

async function incrementFailedAttempts(
  ref: admin.firestore.DocumentReference,
  ip: string,
  userAgent: string
) {
  const snap = await ref.get();
  const attempts = (snap.data()?.attempts || 0) + 1;

  const updates: Record<string, unknown> = {
    attempts,
    lastAttemptAt: admin.firestore.FieldValue.serverTimestamp(),
    ip,
  };

  if (attempts >= FAILED_ATTEMPTS_LIMIT) {
    const lockUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000);
    updates.lockedUntil = admin.firestore.Timestamp.fromDate(lockUntil);
    // Alert: would send email/SMS to admin backup contact
  }

  await ref.set(updates, { merge: true });
}

async function logFailedAttempt(ip: string, userAgent: string, reason: string) {
  await db.collection('auditLogs').add({
    adminId: null,
    action: 'admin_login_failed',
    targetType: 'system',
    reason,
    ipAddress: ip,
    deviceInfo: userAgent,
    sessionId: null,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    metadata: { reason },
  });
}

async function logAuditLog(uid: string, action: string, ip: string, userAgent: string) {
  await db.collection('auditLogs').add({
    adminId: uid,
    action,
    targetType: 'system',
    ipAddress: ip,
    deviceInfo: userAgent,
    sessionId: null,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });
}
