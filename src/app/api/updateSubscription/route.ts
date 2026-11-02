import { NextRequest, NextResponse } from "next/server";
import updateSubscriptionStatus from "@/utils/updateSubscriptionStatus";
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isSuperUser) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  if (req.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  const result = await updateSubscriptionStatus();
  return NextResponse.json({
    message: "Subscriptions updated.",
    logs: result.logs,
    success: result.success
  });
}
