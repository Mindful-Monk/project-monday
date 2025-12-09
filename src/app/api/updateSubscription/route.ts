import { NextRequest, NextResponse } from "next/server";
import updateSubscriptionStatus from "@/utils/updateSubscriptionStatus";

export async function POST(req: NextRequest) {
  const result = await updateSubscriptionStatus();
  return NextResponse.json({
    message: "Subscriptions updated.",
    logs: result.logs,
    success: result.success
  });
}
