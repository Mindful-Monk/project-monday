import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import { Webhook } from "standardwebhooks";

const PRODUCT_CREDITS_MAP: Record<string, number> = {
  "pdt_ouLHaLYnUHA1fVDWFsCqE": 30,
  "pdt_aYEGezZE08PTwf7pBXYK2": 133,
  "pdt_1Go9gRmI8w1UyEXBBuv37": 530,
  "pdt_7Jzp6TPMDr7PGlGlWyZOx": 1800,
};

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const rawBody = await request.text();
    const signature = request.headers.get("webhook-signature");
    const webhookId = request.headers.get("webhook-id");
    const webhookTimestamp = request.headers.get("webhook-timestamp");

    if (!signature || !webhookId || !webhookTimestamp) {
      return NextResponse.json(
        { success: false, message: "Missing required headers" },
        { status: 400 }
      );
    }

    const secret = process.env.DODOPAYMENTS_WEBHOOK_SIGNATURE;
    if (!secret) {
      console.error("Missing webhook secret in environment variables");
      return NextResponse.json({ success: false }, { status: 500 });
    }

    const wh = new Webhook(secret);

    // ✅ Verify webhook signature
    try {
      wh.verify(rawBody, {
        "webhook-id": webhookId,
        "webhook-timestamp": webhookTimestamp,
        "webhook-signature": signature,
      });
    } catch (err) {
      console.error("❌ Webhook signature verification failed:", err);
      return NextResponse.json(
        { success: false, message: "Invalid signature" },
        { status: 401 }
      );
    }

    const data = JSON.parse(rawBody);
    const payload = data.data;
    const eventType = data.type;

    console.log("📦 Webhook Event Type:", eventType);
    console.log("🔍 Payload Product Cart:", payload?.product_cart);

    if (eventType !== "payment.succeeded") {
      console.log(`ℹ️ Unhandled webhook event type: ${eventType}`);
      return NextResponse.json(
        { message: "Event received but not processed", success: true },
        { status: 200 }
      );
    }

    // ✅ Extract payment info safely
    const productId = payload?.product_cart?.[0]?.product_id;
    const userId = payload?.metadata?.userId;
    const totalAmount = payload?.total_amount;
    const isSuccessful = payload?.status === "succeeded";

    console.log("🧾 Product ID:", productId);
    console.log("👤 User ID:", userId);
    console.log("💰 Total Amount:", totalAmount);

    if (!userId || !productId) {
      console.error("❌ Missing userId or productId in webhook payload");
      return NextResponse.json(
        { message: "Missing userId or productId", success: false },
        { status: 400 }
      );
    }

    const credits = PRODUCT_CREDITS_MAP[productId];
    if (!credits || isNaN(credits)) {
      console.error("❌ Unknown product ID or invalid credits:", productId);
      return NextResponse.json(
        { message: "Unknown product or invalid credits", success: false },
        { status: 400 }
      );
    }

    if (!isSuccessful) {
      console.log(`⚠️ Payment not successful for user ${userId}`);
      return NextResponse.json(
        { message: "Payment not completed", success: false },
        { status: 400 }
      );
    }

    // ✅ Update user credits
    const user = await User.findById(userId);
    if (!user) {
      console.error(`❌ User not found: ${userId}`);
      return NextResponse.json(
        { message: "User not found", success: false },
        { status: 404 }
      );
    }

    user.credits = (user.credits || 0) + credits;
    await user.save();

    console.log(`✅ Added ${credits} credits to user ${userId} (product: ${productId})`);

    return NextResponse.json(
      { message: "Credits added successfully", success: true, creditsAdded: credits },
      { status: 200 }
    );
  } catch (error) {
    console.error("💥 Webhook processing error:", error);
    return NextResponse.json(
      { message: "Internal server error", success: false },
      { status: 500 }
    );
  }
}
