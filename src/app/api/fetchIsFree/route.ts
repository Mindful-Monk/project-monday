import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";

export async function POST(request: NextRequest) {
  await dbConnect();

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
  const origin = request.headers.get("origin");
  if (allowedOrigin && origin !== allowedOrigin) {
    return NextResponse.json({ success: false, message: "Unknown request" }, { status: 403 });
  }

  const user = await User.findById(userId);
  if (!user) {
    return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
  }

  const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "2", 10);

  const todayStr = new Date().toISOString().slice(0, 10);
  const lastResetStr = user.usageLastResetDate ? user.usageLastResetDate.toISOString().slice(0, 10) : null;

  let isFree = false

  if ((lastResetStr !== todayStr) || (user.imageEditUsed < DAILY_LIMIT )) {
    // console.log("This is working correct")
    isFree = true
  }

  // console.log("This is isFree value; ", isFree)

  return NextResponse.json({
    success: true,
    isFree
  });
}