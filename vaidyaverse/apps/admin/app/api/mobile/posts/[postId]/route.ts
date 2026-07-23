import { NextResponse } from 'next/server';
import { getVisiblePost } from '../../../../../lib/platform-data';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: { postId: string };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const post = await getVisiblePost(context.params.postId);
    if (!post) {
      return NextResponse.json(
        { success: false, error: { message: 'Post not found.' } },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { message: error instanceof Error ? error.message : 'Unable to load post.' } },
      { status: 500 },
    );
  }
}
