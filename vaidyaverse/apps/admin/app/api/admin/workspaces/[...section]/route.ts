import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminSession } from '../../auth/middleware';
import { applyWorkspaceAction, getWorkspace } from '../../../../../lib/platform-data';

export const dynamic = 'force-dynamic';

const actionSchema = z.object({
  recordId: z.string().min(1),
  action: z.string().min(1),
  reason: z.string().trim().max(1000).nullable().optional(),
});

interface RouteContext {
  params: { section: string[] };
}

export async function GET(req: NextRequest, context: RouteContext) {
  const actor = await verifyAdminSession(req);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: { message: 'Admin authentication required.' } },
      { status: 401 },
    );
  }

  try {
    const section = context.params.section.join('/');
    return NextResponse.json({ success: true, data: await getWorkspace(section) });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: { message: error instanceof Error ? error.message : 'Unable to load records.' } },
      { status: 400 },
    );
  }
}

export async function POST(req: NextRequest, context: RouteContext) {
  const actor = await verifyAdminSession(req);
  if (!actor) {
    return NextResponse.json(
      { success: false, error: { message: 'Admin authentication required.' } },
      { status: 401 },
    );
  }

  try {
    const section = context.params.section.join('/');
    const body = actionSchema.parse(await req.json());
    await applyWorkspaceAction(
      section,
      body.recordId,
      body.action,
      body.reason ?? null,
      actor,
    );
    return NextResponse.json({ success: true, data: await getWorkspace(section) });
  } catch (error) {
    const isValidationError = error instanceof z.ZodError;
    return NextResponse.json(
      { success: false, error: { message: isValidationError ? 'Invalid action request.' : error instanceof Error ? error.message : 'Action failed.' } },
      { status: isValidationError ? 400 : 422 },
    );
  }
}
