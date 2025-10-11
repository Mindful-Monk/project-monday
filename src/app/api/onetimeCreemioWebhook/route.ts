import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import User from "@/models/user.model";
import dbConnect from "@/dbConnect/dbConnect";
import OneTimeGlobalPayment from "@/models/oneTimeGlobalPayment.model";

// Webhook signature verification
function verifyWebhookSignature(
  rawBody: string,
  receivedSignature: string,
  secret: string
): boolean {
  const computedSignature = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  // Compare as hex strings to avoid encoding issues
  return crypto.timingSafeEqual(
    Buffer.from(computedSignature, "hex"),
    Buffer.from(receivedSignature, "hex")
  );
}

// Validate payload structure
function validateCheckoutPayload(payload: any): {
  valid: boolean;
  error?: string;
} {
  const order = payload?.object?.order;
  const userId = payload?.object?.request_id;
  const credits = payload?.object?.metadata?.credits;

  if (!order || !userId) {
    return { valid: false, error: "Missing required payload fields" };
  }

  if (!credits || isNaN(Number(credits)) || Number(credits) <= 0) {
    return { valid: false, error: "Invalid credits value" };
  }

  return { valid: true };
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    // Parse and validate request
    const rawBody = await request.text();
    const receivedSignature = request.headers.get("creem-signature");

    if (!receivedSignature) {
      console.warn("Webhook received without signature");
      return NextResponse.json(
        { message: "Missing webhook signature", success: false },
        { status: 401 }
      );
    }

    // Verify webhook signature
    const secret = process.env.CREEMIO_WEBHOOK_SIGNATURE;
    if (!secret) {
      console.error("CREEMIO_WEBHOOK_SIGNATURE not configured");
      return NextResponse.json(
        { message: "Server configuration error", success: false },
        { status: 500 }
      );
    }

    if (!verifyWebhookSignature(rawBody, receivedSignature, secret)) {
      console.error("Invalid webhook signature detected");
      return NextResponse.json(
        { message: "Invalid signature", success: false },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody);
    // console.log("Webhook event received:", payload.eventType);

    // Handle checkout.completed event
    if (payload.eventType === "checkout.completed") {
      // Validate payload structure
      const validation = validateCheckoutPayload(payload);
      if (!validation.valid) {
        console.error("Invalid payload:", validation.error);
        return NextResponse.json(
          { message: validation.error, success: false },
          { status: 400 }
        );
      }

      const order = payload.object.order;
      const userId = payload.object.request_id;
      const credits = Number(payload.object.metadata.credits);
      const objectId = payload.object.id;
      const amount = order.amount;
      const customerId = payload.object.customer.id;
      const isSuccessful = order.status === "paid";

      if (!isSuccessful) {
        console.log(`Payment not successful for user ${userId}`);
        return NextResponse.json(
          { message: "Payment not completed", success: false },
          { status: 400 }
        );
      }

      // Check for duplicate processing FIRST (idempotency)
      const existingPayment = await OneTimeGlobalPayment.findOne({
        objectId: objectId,
      });

      if (!existingPayment) {
        console.error(`Payment record not found for objectId: ${objectId}`);
        return NextResponse.json(
          { message: "Payment record not found", success: false },
          { status: 404 }
        );
      }

      if (existingPayment.creditsAdded) {
        console.log(`Duplicate webhook for objectId ${objectId}, skipping`);
        return NextResponse.json(
          { message: "Already processed", success: true },
          { status: 200 }
        );
      }

      // Fetch user
      const user = await User.findById(userId);
      if (!user) {
        console.error(`User not found: ${userId}`);
        return NextResponse.json(
          { message: "User not found", success: false },
          { status: 404 }
        );
      }

      // Update user credits and customer ID
      user.credits = (user.credits || 0) + credits;
      user.customerId = customerId;
      await user.save();

      // Update payment record
      existingPayment.paymentStatus = "paid";
      existingPayment.paymentAmount = amount;
      existingPayment.creditsAdded = true;
      await existingPayment.save();

      // console.log(
      //   `Successfully processed payment: userId=${userId}, credits=${credits}, objectId=${objectId}`
      // );

      return NextResponse.json(
        {
          message: "Credits added successfully",
          success: true,
          creditsAdded: credits,
        },
        { status: 200 }
      );
    }

    // Unhandled event type - return 200 to acknowledge receipt
    console.log(`Unhandled webhook event type: ${payload.eventType}`);
    return NextResponse.json(
      { message: "Event received but not processed", success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("Webhook processing error:", error);

    // Return 500 for actual server errors
    return NextResponse.json(
      {
        message: "Internal server error",
        success: false,
      },
      { status: 500 }
    );
  }
}