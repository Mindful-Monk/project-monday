import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import { Webhook } from "standardwebhooks";
import OneTimeGlobalPayment from "@/models/oneTimeGlobalPayment.model";

const PRODUCT_CREDITS_MAP: Record<string, number> = {
  // "pdt_r1aB9QupNsrVLDQIsP75Q": 30,          // ----------- for test (3/3) -----------
  "pdt_T7aka1lSsnl94HjzUY3bR": 30,
  "pdt_DFN298osBMM2oMGyXBDXq": 70,
  "pdt_G4UijxWRs5wgUT0IjucdW": 110,
  "pdt_zp4eoauiLFpgLvSzHHPSf": 230,
  "pdt_QOYZeqkult7DNlBjRTKs2": 390,
  "pdt_E4KnSMHV4IsXic8CEH8pY": 800,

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

    if (!userId || !productId) {
      console.error("Missing userId or productId in webhook payload");
      return NextResponse.json(
        { message: "Missing userId or productId", success: false },
        { status: 400 }
      );
    }

    const credits = PRODUCT_CREDITS_MAP[productId];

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

    const existingPayment = await OneTimeGlobalPayment.findOne({ recieptId: recieptId })

    if (!existingPayment) {
      console.error(`Payment record not found for recieptId: ${recieptId}`);
      return NextResponse.json(
        { message: "Payment record not found", success: false },
        { status: 404 }
      );
    }

    if (existingPayment.creditsAdded) {
      console.log(`Duplicate webhook for recieptId ${recieptId}, skipping`);
      return NextResponse.json(
        { message: "Already processed", success: true },
        { status: 200 }
      );
    }

    const user = await User.findById(userId);
    if (!user) {
      console.error(`User not found: ${userId}`);
      return NextResponse.json(
        { message: "User not found", success: false },
        { status: 404 }
      );
    }

    user.credits = (user.credits || 0) + credits;
    user.customerId = customerId;
    await user.save();

    existingPayment.paymentStatus = "paid";
    existingPayment.paymentAmount = totalAmount;
    existingPayment.creditsAdded = true;
    existingPayment.credits = credits

    await existingPayment.save();

    // console.log(`Added ${credits} credits to user ${userId} (product: ${productId})`);


    return NextResponse.json(
      { message: "Credits added successfully", success: true, creditsAdded: credits },
      { status: 200 }
    );
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { message: "Internal server error", success: false },
      { status: 500 }
    );
  }
}
