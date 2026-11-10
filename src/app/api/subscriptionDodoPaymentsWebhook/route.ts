import { SUBSCRIPTION_PRODUCTS } from '@/lib/paymentProducts';
import { grantSubscriptionCredits } from '@/lib/creditBalance';
import { withDatabaseTransaction } from '@/lib/databaseTransaction';
import { NextRequest, NextResponse } from "next/server";
import User from "@/models/user.model";
import { Webhook } from "standardwebhooks";
import GlobalPayment from "@/models/globalPayment.model";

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

    const secret = process.env.DODOPAYMENTS_SUBSCRIPTION_WEBHOOK_SIGNATURE;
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
    // console.log("Webhook data: ", data)
    // console.log("Webhook Payload :", payload);
    // console.log("Webhook Event Type:", eventType);

    if (eventType === "subscription.active") {
      // Handle subscription active
      const customerId = payload?.customer?.customer_id;
      const productId = payload?.product_id;
      const userId = payload?.metadata?.userId;
      const recieptId = payload?.metadata?.recieptId
      const totalAmount = payload?.recurring_pre_tax_amount;
      const subscriptionId = payload?.subscription_id;
      const subscriptionStatus = payload?.status;
      const subscriptionEnd = payload?.next_billing_date;


      // console.log("Payload Product Id:", productId);

      if (!customerId || !productId || !userId || !recieptId || !subscriptionId || !subscriptionEnd || !Number.isFinite(new Date(subscriptionEnd).getTime())) {
        console.error("Missing customerId or productId in subscription.active payload");
        return NextResponse.json(
          { message: "Missing info for subscription.active", success: false },
          { status: 400 }
        );
      }

      const credits = Object.hasOwn(SUBSCRIPTION_PRODUCTS, productId) ? SUBSCRIPTION_PRODUCTS[productId].credits : undefined;
      if (!credits) {
        console.error("Unknown product ID for renewal:", productId);
        return NextResponse.json(
          { message: "Unknown product", success: false },
          { status: 400 }
        );
      }


      const subscriptionPlan = SUBSCRIPTION_PRODUCTS[productId].plan;

      return await withDatabaseTransaction(async billingSession => {
        const user = await User.findById(userId).session(billingSession);
        if (!user) {
          console.error(`User not found: ${userId}`);
          return NextResponse.json(
            { message: "User not found", success: false },
            { status: 404 }
          );
        }

        // Idempotency check: Check if we already processed this transaction
        const existingPayment = await GlobalPayment.findOne({ recieptId: recieptId }).session(billingSession);
        if (!existingPayment) {
          console.error(`Payment record not found for recieptId: ${recieptId}`);
          return NextResponse.json(
            { message: "Payment record not found", success: false },
            { status: 404 }
          );
        }

        if (existingPayment.userId.toString() !== userId || (existingPayment.subscriptionId && existingPayment.subscriptionId !== subscriptionId)) {
          return NextResponse.json({ success: false, message: 'Subscription does not match the checkout.' }, { status: 400 });
        }

        if (existingPayment.creditsAdded) {
          // console.log(`Duplicate webhook for recieptId ${recieptId}, skipping`);
          return NextResponse.json(
            { message: "Already processed", success: true },
            { status: 200 }
          );
        }

        const planLevels: Record<string, number> = { "Basic": 1, "Plus": 2, "Pro": 3 };
        const currentLevel = planLevels[user?.subscriptionPlan || ""] || 0;
        const targetLevel = planLevels[subscriptionPlan] || 0;

        if (currentLevel > 0 && targetLevel > currentLevel) {
          // Upgrade Flow
          console.log("Initiating upgrade to:", subscriptionPlan);
          grantSubscriptionCredits(user, credits);
        }
        else {
          grantSubscriptionCredits(user, credits, true);
          user.subscriptionCreditsRevision = (user.subscriptionCreditsRevision || 0) + 1;
        }
        user.customerId = customerId;
        user.subscriptionId = subscriptionId;
        user.subscriptionStatus = subscriptionStatus;
        user.subscriptionPlan = subscriptionPlan;
        user.subscriptionEnd = subscriptionEnd;
        await user.save({ session: billingSession });

        existingPayment.paymentStatus = "paid";
        existingPayment.paymentAmount = totalAmount;
        existingPayment.creditsAdded = true;
        existingPayment.credits = credits
        existingPayment.subscriptionId = subscriptionId
        existingPayment.subscriptionStatus = subscriptionStatus
        existingPayment.subscriptionPlan = subscriptionPlan
        existingPayment.subscriptionEnd = subscriptionEnd

        await existingPayment.save({ session: billingSession });


        // console.log(`Subscription added for user ${user._id}, added ${credits} credits`);

        return NextResponse.json(
          { message: "Subscription Active processed successfully", success: true },
          { status: 200 }
        );
      });
    }

    else if (eventType === "subscription.renewed") {
      // Handle subscription active
      const customerId = payload?.customer?.customer_id;
      const productId = payload?.product_id;
      const userId = payload?.metadata?.userId;
      const recieptId = payload?.metadata?.recieptId
      const totalAmount = payload?.recurring_pre_tax_amount;
      const subscriptionId = payload?.subscription_id;
      const subscriptionStatus = payload?.status;
      const subscriptionEnd = payload?.next_billing_date;


      console.log("Payload Product Id:", productId);

      if (!customerId || !productId || !userId || !recieptId || !subscriptionId || !subscriptionEnd || !Number.isFinite(new Date(subscriptionEnd).getTime())) {
        console.error("Missing customerId or productId in subscription.active payload");
        return NextResponse.json(
          { message: "Missing info for subscription.active", success: false },
          { status: 400 }
        );
      }

      const credits = Object.hasOwn(SUBSCRIPTION_PRODUCTS, productId) ? SUBSCRIPTION_PRODUCTS[productId].credits : undefined;
      const subscriptionPlan = SUBSCRIPTION_PRODUCTS[productId]?.plan;
      if (!credits) {
        console.error("Unknown product ID for renewal:", productId);
        return NextResponse.json(
          { message: "Unknown product", success: false },
          { status: 400 }
        );
      }

      return await withDatabaseTransaction(async billingSession => {
        const user = await User.findById(userId).session(billingSession);
        if (!user) {
          console.error(`User not found: ${userId}`);
          return NextResponse.json(
            { message: "User not found", success: false },
            { status: 404 }
          );
        }

        // Idempotency check: Check if we already processed this transaction
        const existingPayment = await GlobalPayment.findOne({ recieptId: recieptId }).session(billingSession);
        if (!existingPayment) {
          console.error(`Payment record not found for recieptId: ${recieptId}`);
          return NextResponse.json(
            { message: "Payment record not found", success: false },
            { status: 404 }
          );
        }

        if (existingPayment.userId.toString() !== userId || (existingPayment.subscriptionId && existingPayment.subscriptionId !== subscriptionId)) {
          return NextResponse.json({ success: false, message: 'Subscription does not match the checkout.' }, { status: 400 });
        }

        if (existingPayment.creditsAdded && existingPayment.subscriptionEnd && new Date(existingPayment.subscriptionEnd).getTime() >= new Date(subscriptionEnd).getTime()) {
          // console.log(`Duplicate webhook for recieptId ${recieptId}, skipping`);
          return NextResponse.json(
            { message: "Already processed", success: true },
            { status: 200 }
          );
        }


        const planLevels: Record<string, number> = { "Basic": 1, "Plus": 2, "Pro": 3 };
        const currentLevel = planLevels[user?.subscriptionPlan || ""] || 0;
        const targetLevel = planLevels[subscriptionPlan] || 0;

        if (currentLevel > 0 && targetLevel > currentLevel) {
          // Upgrade Flow
          console.log("Initiating upgrade to:", subscriptionPlan);
          grantSubscriptionCredits(user, credits);
        }
        else {
          grantSubscriptionCredits(user, credits, true);
          user.subscriptionCreditsRevision = (user.subscriptionCreditsRevision || 0) + 1;
        }

        user.subscriptionStatus = subscriptionStatus;
        user.subscriptionPlan = subscriptionPlan;
        user.subscriptionEnd = subscriptionEnd;
        await user.save({ session: billingSession });

        existingPayment.paymentStatus = "paid";
        existingPayment.paymentAmount = totalAmount;
        existingPayment.creditsAdded = true;
        existingPayment.credits = credits
        existingPayment.subscriptionId = subscriptionId
        existingPayment.subscriptionStatus = subscriptionStatus
        existingPayment.subscriptionPlan = subscriptionPlan
        existingPayment.subscriptionEnd = subscriptionEnd

        await existingPayment.save({ session: billingSession });


        // console.log(`Subscription added for user ${user._id}, added ${credits} credits`);

        return NextResponse.json(
          { message: "Subscription Active processed successfully", success: true },
          { status: 200 }
        );
      });
    } else {
      console.log(`Unhandled webhook event type: ${eventType}`);
      return NextResponse.json(
        { message: "Event received but not processed", success: true },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { message: "Internal server error", success: false },
      { status: 500 }
    );
  }
}
