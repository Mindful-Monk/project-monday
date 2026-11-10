import { TOPUP_CREDITS } from '@/lib/paymentProducts';
import { grantPurchasedCredits } from '@/lib/creditBalance';
import { withDatabaseTransaction } from '@/lib/databaseTransaction';
import { NextRequest, NextResponse } from "next/server";
import User from "@/models/user.model";
import { Webhook } from "standardwebhooks";
import OneTimeGlobalPayment from "@/models/oneTimeGlobalPayment.model";

export async function POST(request: NextRequest) {
  try {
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

    const secret = process.env.DODOPAYMENTS_ONETIME_WEBHOOK_SIGNATURE;
    if (!secret) {
      console.error("Missing webhook secret in environment variables");
      return NextResponse.json({ success: false }, { status: 500 });
    }

    const wh = new Webhook(secret);

    try {
      wh.verify(rawBody, {
        "webhook-id": webhookId,
        "webhook-timestamp": webhookTimestamp,
        "webhook-signature": signature,
      });
    } catch (err) {
      console.error("Webhook signature verification failed:", err);
      return NextResponse.json(
        { success: false, message: "Invalid signature" },
        { status: 401 }
      );
    }

    const data = JSON.parse(rawBody);
    const payload = data.data;
    const eventType = data.type;

    // console.log("Webhook Event Type:", eventType);
    // console.log("Payload Product Cart:", payload?.product_cart);

    if (eventType !== "payment.succeeded") {
      console.log(`Unhandled webhook event type: ${eventType}`);
      return NextResponse.json(
        { message: "Event received but not processed", success: true },
        { status: 200 }
      );
    }

    const productId = payload?.product_cart?.[0]?.product_id;
    const userId = payload?.metadata?.userId;
    const totalAmount = payload?.total_amount;
    const recieptId = payload?.metadata?.recieptId
    const customerId = payload?.customer?.customer_id
    const isSuccessful = payload?.status === "succeeded";

    if (!userId || !productId || !recieptId) {
      console.error("Missing userId or productId in webhook payload");
      return NextResponse.json(
        { message: "Missing userId or productId", success: false },
        { status: 400 }
      );
    }

    const credits = Object.hasOwn(TOPUP_CREDITS, productId) ? TOPUP_CREDITS[productId] : undefined;

    if (!credits || isNaN(credits)) {
      console.error("Unknown product ID or invalid credits:", productId);
      return NextResponse.json(
        { message: "Unknown product or invalid credits", success: false },
        { status: 400 }
      );
    }

    if (!isSuccessful) {
      console.log(`Payment not successful for user ${userId}`);
      return NextResponse.json(
        { message: "Payment not completed", success: false },
        { status: 400 }
      );
    }

    return await withDatabaseTransaction(async billingSession => {
      const existingPayment = await OneTimeGlobalPayment.findOne({ recieptId: recieptId }).session(billingSession)

      if (!existingPayment) {
        console.error(`Payment record not found for recieptId: ${recieptId}`);
        return NextResponse.json(
          { message: "Payment record not found", success: false },
          { status: 404 }
        );
      }

      if (existingPayment.userId.toString() !== userId || existingPayment.productId !== productId) {
        return NextResponse.json({ success: false, message: 'Payment does not match the checkout.' }, { status: 400 });
      }

      if (existingPayment.creditsAdded) {
        console.log(`Duplicate webhook for recieptId ${recieptId}, skipping`);
        return NextResponse.json(
          { message: "Already processed", success: true },
          { status: 200 }
        );
      }

      const user = await User.findById(userId).session(billingSession);
      if (!user) {
        console.error(`User not found: ${userId}`);
        return NextResponse.json(
          { message: "User not found", success: false },
          { status: 404 }
        );
      }

      grantPurchasedCredits(user, credits);
      user.customerId = customerId;
      await user.save({ session: billingSession });

      existingPayment.paymentStatus = "paid";
      existingPayment.paymentAmount = totalAmount;
      existingPayment.creditsAdded = true;
      existingPayment.credits = credits

      await existingPayment.save({ session: billingSession });

      // console.log(`Added ${credits} credits to user ${userId} (product: ${productId})`);


      return NextResponse.json(
        { message: "Credits added successfully", success: true, creditsAdded: credits },
        { status: 200 }
      );
    });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { message: "Internal server error", success: false },
      { status: 500 }
    );
  }
}
