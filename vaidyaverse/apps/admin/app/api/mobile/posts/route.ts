import { NextResponse } from 'next/server';
import { listVisiblePosts } from '../../../../lib/platform-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listVisiblePosts() });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { message: error instanceof Error ? error.message : 'Unable to load posts.' } },
      { status: 500 },
    );
  }
}
