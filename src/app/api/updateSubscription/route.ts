import { NextRequest, NextResponse } from "next/server";
import updateSubscriptionStatus from "@/utils/updateSubscriptionStatus";
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import { timingSafeEqual } from 'node:crypto';

export async function POST(req: NextRequest) {
  const authorization = req.headers.get('authorization');
  if (authorization !== null) {
    // Scheduled requests authenticate without browser cookies or an Origin header.
    const secret = process.env.CRON_SECRET;
    const expected = Buffer.from(`Bearer ${secret ?? ''}`);
    const received = Buffer.from(authorization);
    if (!secret || received.length !== expected.length || !timingSafeEqual(received, expected)) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
  } else {
    const session = await getServerSession(authOptions);
    if (!session?.user?.isSuperUser) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    if (req.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  const result = await updateSubscriptionStatus();
  return NextResponse.json({
    message: result.success ? "Subscriptions updated." : "Subscription update failed.",
    logs: result.logs,
    success: result.success
  }, { status: result.success ? 200 : 500 });
}
