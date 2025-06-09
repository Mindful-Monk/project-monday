import { NextRequest, NextResponse } from "next/server";
import updateSubscriptionStatus from "@/utils/updateSubscriptionStatus";

export async function POST(req: NextRequest) {
  await updateSubscriptionStatus();
  return NextResponse.json({ message: "Subscriptions updated." });
}
