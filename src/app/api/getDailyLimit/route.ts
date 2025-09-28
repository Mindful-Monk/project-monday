import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "2");
  
  return NextResponse.json({
    success: true,
    dailyLimit: DAILY_LIMIT
  });
}