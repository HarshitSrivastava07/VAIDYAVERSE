import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { admin, getAdminDb } from '../../../../lib/firebase-admin';

const db = getAdminDb();

/**
 * Admin Auth Middleware
 * Verifies admin session on every protected API route.
 * Updates lastActiveAt in Firestore session.
 */
export async function verifyAdminSession(req: NextRequest): Promise<{
  uid: string;
  sessionId: string;
  email: string;
} | null> {
  const sessionCookie = req.cookies.get('vv_admin_session')?.value;

  if (!sessionCookie) return null;

  if (!process.env.JWT_SECRET) {
    return null;
  }

  const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

  try {
    const { payload } = await jwtVerify(sessionCookie, JWT_SECRET);

    const sessionData = payload as {
      uid: string;
      email: string;
      role: string;
      sessionId: string;
      twoFactorVerified: boolean;
      localDevelopmentSession?: boolean;
    };

    // Verify it's admin with 2FA verified
    if (sessionData.role !== 'admin' || !sessionData.twoFactorVerified) {
      return null;
    }

    if (
      process.env.NODE_ENV !== 'production' &&
      process.env.ENABLE_LOCAL_ADMIN_AUTH === 'true' &&
      sessionData.localDevelopmentSession === true
    ) {
      return {
        uid: sessionData.uid,
        sessionId: sessionData.sessionId,
        email: sessionData.email,
      };
    }

    // Verify session still active in Firestore
    const sessionSnap = await db.doc(`adminSessions/${sessionData.sessionId}`).get();
    if (!sessionSnap.exists || !sessionSnap.data()?.isActive) {
      return null;
    }

    const session = sessionSnap.data()!;
    const expiresAt = session.expiresAt.toDate();

    if (expiresAt < new Date()) {
      // Session expired - invalidate
      await db.doc(`adminSessions/${sessionData.sessionId}`).update({ isActive: false });
      return null;
    }

    // Update lastActiveAt (extends session - 15 min rolling)
    const newExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await db.doc(`adminSessions/${sessionData.sessionId}`).update({
      lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: admin.firestore.Timestamp.fromDate(newExpiry),
    });

    return {
      uid: sessionData.uid,
      sessionId: sessionData.sessionId,
      email: sessionData.email,
    };
  } catch {
    return null;
  }
}

/**
 * Middleware factory for protected admin API routes.
 * Usage: export const GET = withAdminAuth(handler);
 */
export function withAdminAuth(
  handler: (req: NextRequest, admin: { uid: string; sessionId: string; email: string }) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const adminSession = await verifyAdminSession(req);

    if (!adminSession) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Admin authentication required' } },
        { status: 401 }
      );
    }

    return handler(req, adminSession);
  };
}
