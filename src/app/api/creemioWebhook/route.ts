import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import User from "@/models/user.model";
import dbConnect from "@/dbConnect/dbConnect";

export async function POST(request: NextRequest) {
  try {
    await dbConnect(); // Ensure DB is connected

    // Clone request body for signature verification
    const rawBody = await request.text();
    const payload = JSON.parse(rawBody);
    console.log("Webhook payload:", payload);

    // Extract and verify webhook headers
    const receivedSignature = request.headers.get("creem-signature");

    if (!receivedSignature) {
      return NextResponse.json(
        { message: "Missing required headers", success: false },
        { status: 400 }
      );
    }

    // Generate secret and verify signature
    const secret = process.env.CREEMIO_WEBHOOK_SIGNATURE as string;
    const computedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (!crypto.timingSafeEqual(Buffer.from(computedSignature, "utf8"), Buffer.from(receivedSignature, "utf8"))) {
      throw new Error("Invalid webhook signature.");
    }

    const eventType = payload.eventType;

    // Handle event logic
    if (eventType === "checkout.completed") {
      const order = payload.object.order;
      const userId = payload.object.request_id;
      const credits = Number(payload.object.metadata.credits) || 0;
      const isSuccessful = order.status === "paid";

      if (isSuccessful) {
        // Fetch user from DB and update credits
        const userData = await User.findById(userId);
        if (!userData) {
          return NextResponse.json({ message: "User not found", success: false }, { status: 404 });
        }

        const newCredits = userData.credits + credits;
        await User.findByIdAndUpdate(userId, { credits: newCredits });

        console.log(`Updated user ${userId} with ${credits} new credits.`);

        return NextResponse.json(
          { message: "Credits added successfully", success: true },
          { status: 200 }
        );
      }

      return NextResponse.json({ message: "Payment failed", success: false }, { status: 400 });
    }

    // If the event is not handled
    return NextResponse.json({ message: "Unhandled webhook event", success: false }, { status: 400 });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json(
      { message: "Webhook processing failed", success: false },
      { status: 400 }
    );
  }
}
