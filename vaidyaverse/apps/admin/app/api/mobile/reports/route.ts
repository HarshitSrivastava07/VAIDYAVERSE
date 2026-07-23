import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createReport, verifyMobileUser } from '../../../../lib/platform-data';

export const dynamic = 'force-dynamic';

const reportSchema = z.object({
  targetType: z.enum(['post', 'comment', 'message', 'profile']),
  targetId: z.string().trim().min(1).max(200),
  targetOwnerId: z.string().trim().max(200).nullable().optional(),
  reason: z.enum([
    'patient_identity',
    'wrong_info',
    'fake_doctor',
    'abusive',
    'spam',
    'harassment',
    'sensitive_media',
    'prescription_misuse',
    'copyright',
    'other',
  ]),
  description: z.string().trim().max(1000).nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const userId = await verifyMobileUser(
      req.headers.get('authorization'),
      req.headers.get('x-vaidyaverse-local-user-id'),
    );
    const body = reportSchema.parse(await req.json());
    const report = await createReport({ reportedByUserId: userId, ...body });
    return NextResponse.json({ success: true, data: report }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to submit report.';
    const status = message.includes('already reported') ? 409 : error instanceof z.ZodError ? 400 : 401;
    return NextResponse.json({ success: false, error: { message } }, { status });
  }
}
