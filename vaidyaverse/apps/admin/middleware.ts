import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(req: NextRequest) {
  const sessionCookie = req.cookies.get('vv_admin_session')?.value;
  const jwtSecret = process.env.JWT_SECRET;

  if (!sessionCookie || !jwtSecret) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  try {
    const { payload } = await jwtVerify(
      sessionCookie,
      new TextEncoder().encode(jwtSecret)
    );

    if (payload.role !== 'admin' || payload.twoFactorVerified !== true) {
      throw new Error('Invalid admin session');
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/', req.url));
  }
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
