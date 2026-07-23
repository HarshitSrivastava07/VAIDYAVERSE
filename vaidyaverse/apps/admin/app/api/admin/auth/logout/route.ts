import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { admin, getAdminDb } from '../../../../../lib/firebase-admin';

const db = getAdminDb();

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ success: true });
  response.cookies.set('vv_admin_session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });

  const sessionCookie = req.cookies.get('vv_admin_session')?.value;
  if (!sessionCookie || !process.env.JWT_SECRET) {
    return response;
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(sessionCookie, secret);
    const session = payload as {
      uid?: string;
      sessionId?: string;
      email?: string;
      role?: string;
    };

    if (!session.sessionId) {
      return response;
    }

    await db.doc(`adminSessions/${session.sessionId}`).set(
      {
        isActive: false,
        loggedOutAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    await db.collection('auditLogs').add({
      adminId: session.uid || null,
      action: 'admin_logout',
      targetType: 'system',
      targetId: session.sessionId,
      targetUserId: session.uid || null,
      reason: 'Admin signed out',
      ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown',
      deviceInfo: req.headers.get('user-agent') || 'unknown',
      sessionId: session.sessionId,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
  } catch {
    // Logout must be idempotent. Clear the cookie even if the session is already invalid.
  }

  return response;
}

