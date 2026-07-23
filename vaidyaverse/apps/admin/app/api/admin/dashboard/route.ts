import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminSession } from '../auth/middleware';
import { getDashboardData } from '../../../../lib/platform-data';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const actor = await verifyAdminSession(req);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: { message: 'Admin authentication required.' } },
      { status: 401 },
    );
  }

  try {
    return NextResponse.json({ success: true, data: await getDashboardData() });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { message: error instanceof Error ? error.message : 'Unable to load dashboard.' } },
      { status: 500 },
    );
  }
}
