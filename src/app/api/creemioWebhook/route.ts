import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import GlobalPayment from "@/models/globalPayment.model"
import User from "@/models/user.model";

export async function POST(request: NextRequest) {
  try {
    //parsing body and verifying signature
    const rawBody = await request.text();
    const payload = JSON.parse(rawBody);
    console.log("Webhook payload:", payload);

    const receivedSignature = request.headers.get("creem-signature");

    if (!receivedSignature) {
      return NextResponse.json(
        { message: "Missing required headers", success: false },
        { status: 400 }
      );
    }

    const secret = process.env.CREEMIO_WEBHOOK_SIGNATURE as string;
    const computedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (!crypto.timingSafeEqual(Buffer.from(computedSignature, "utf8"), Buffer.from(receivedSignature, "utf8"))) {
      throw new Error("Invalid webhook signature.");
    }

    const eventType = payload.eventType;

    // Handle subscription.trialing event
    if (eventType === "subscription.trialing") {
      const userId = payload.object.metadata.userId;
      const transactionId = payload.object.metadata.transactionId;
      const planName = payload.object.metadata.planName;
      const orderStatus = payload.object.status;
      const customerId = payload.object.customer?.id;

      const payment = await GlobalPayment.findById(transactionId);
      if (!payment) {
        console.warn(`transactionId ${transactionId} not found in database.`);
        return NextResponse.json({ message: 'transactionId not found in database', success: false }, { status: 404 });
      }

      if (payment.creditsAdded) {
        console.log(`✅ Credits already added for transactionId ${transactionId}. Skipping duplicate.`);
        return NextResponse.json({ message: 'Already processed', success: true }, { status: 200 });
      }

      if (orderStatus !== "trialing") {
        return NextResponse.json(
          { message: "Subscription not in trial state", success: false },
          { status: 400 }
        );
      }

      const user = await User.findById(userId);

      if (!user) {
        return NextResponse.json(
          { message: "User not found", success: false },
          { status: 404 }
        );
      }

      const user_trial_status = user.trial_status;

      if (user_trial_status === "ended" || user_trial_status === "active") {
        return NextResponse.json(
          { message: "Trial already ended or active. User can't use 2 trials.", success: false },
          { status: 400 }
        );
      }

      const trial_start_time = payload.object.current_period_start_date;
      const trial_end_time = payload.object.current_period_end_date;
      const credits = 30;

      const updateUserData = {
        $inc: { credits: credits },
        subscription_status: "trialing",
        subscriptionType: planName,
        trial_status: "active",
        customerId,
        trial_start_time,
        trial_end_time,
      };

      const updateResult = await User.findByIdAndUpdate(userId, updateUserData, {
        new: true,
        runValidators: true
      });

      if (!updateResult) {
        return NextResponse.json(
          { message: "Failed to update user", success: false },
          { status: 500 }
        );
      }

      const updateTransactionData = {
        customerId,
        subscription_status: "trialing",
        subscription_type: planName,
        trial_status: "active",
        payment_status: "yet",
        creditsAdded: true,
        trial_start_time,
        trial_end_time,
      };

      const updateTransactionResult = await GlobalPayment.findByIdAndUpdate(transactionId, updateTransactionData, {
        new: true,
        runValidators: true
      });

      if (!updateTransactionResult) {
        return NextResponse.json(
          { message: "Failed to update global payment", success: false },
          { status: 500 }
        );
      }

      console.log(`Subscription payment: Added ${credits} credits to user ${userId}, plan: ${planName}, status: ${orderStatus}`);
      return NextResponse.json(
        { message: "Subscription payment processed successfully", success: true },
        { status: 200 }
      );
    }

    // Handle subscription.paid event
    else if (eventType === "subscription.paid") {
      const userId = payload.object.metadata.userId;
      const transactionId = payload.object.metadata.transactionId;
      const planName = payload.object.metadata.planName;
      const orderStatus = payload.object.status;
      const customerId = payload.object.customer?.id;
      const amount = payload.object.product.price;

      if (orderStatus === "trialing") {
        return NextResponse.json(
          { message: "Trial state subscription already processed", success: false },
          { status: 400 }
        );
      }

      // Fixed: Added missing curly braces for findOne query
      const payment = await GlobalPayment.findById(transactionId);
      if (!payment) {
        console.warn(`transactionId ${transactionId} not found in database.`);
        return NextResponse.json({ message: 'transactionId not found in database', success: false }, { status: 404 });
      }

      if (payment.creditsAdded) {
        console.log(`✅ Credits already added for transactionId ${transactionId}. Skipping duplicate.`);
        return NextResponse.json({ message: 'Already processed', success: true }, { status: 200 });
      }

      const user = await User.findById(userId);

      if (!user) {
        return NextResponse.json(
          { message: "User not found", success: false },
          { status: 404 }
        );
      }

      if (orderStatus === "active") {
        const subscription_start_time = payload.object.current_period_start_date;
        const subscription_end_time = payload.object.current_period_end_date;

        const creditsStr = payload.object.metadata?.credits;
        if (!creditsStr || typeof creditsStr !== 'string') {
          return NextResponse.json(
            { message: "Missing credits metadata", success: false },
            { status: 400 }
          );
        }

        const credits = parseInt(creditsStr, 10);

        const updateUserData = {
          $inc: { credits: credits },
          subscription_status: "active",
          subscriptionType: planName,
          trial_status: "ended",
          isSubscribed: "yes",
          customerId,
          subscription_start_time,
          subscription_end_time,
        };

        const updateResult = await User.findByIdAndUpdate(userId, updateUserData, {
          new: true,
          runValidators: true
        });

        if (!updateResult) {
          return NextResponse.json(
            { message: "Failed to update user", success: false },
            { status: 500 }
          );
        }

        const updateTransactionData = {
          customerId,
          subscription_status: "active",
          subscription_type: planName,
          trial_status: "ended",
          payment_status: "paid",
          creditsAdded: true,
          subscription_start_time,
          subscription_end_time,
          amount,
        };

        const updateTransactionResult = await GlobalPayment.findByIdAndUpdate(transactionId, updateTransactionData, {
          new: true,
          runValidators: true
        });

        if (!updateTransactionResult) {
          return NextResponse.json(
            { message: "Failed to update global payment", success: false },
            { status: 500 }
          );
        }

        console.log(`Subscription payment: Added ${credits} credits to user ${userId}, plan: ${planName}, status: ${orderStatus}`);
        return NextResponse.json(
          { message: "Subscription payment processed successfully", success: true },
          { status: 200 }
        );
      }
    }

    // Handle subscription.expired event - Fixed: moved to proper level
    else if (eventType === "subscription.expired") {
      const userId = payload.object.metadata.userId;
      const transactionId = payload.object.metadata.transactionId;
      const planName = payload.object.metadata.planName;
      const orderStatus = payload.object.status;
      const customerId = payload.object.customer?.id;

      if (orderStatus === "active") {
        return NextResponse.json(
          { message: "Payment retries are still happening. Can't expire subscription right now.", success: false },
          { status: 400 }
        );
      }

      const user = await User.findById(userId);

      if (!user) {
        return NextResponse.json(
          { message: "User not found", success: false },
          { status: 404 }
        );
      }

      if (orderStatus === "canceled") {
        const updateUserData = {
          subscription_status: "ended",
          subscriptionType: "Free",
          trial_status: "ended",
          isSubscribed: "no",
          credits: 0,
          customerId,
        };

        const updateResult = await User.findByIdAndUpdate(userId, updateUserData, {
          new: true,
          runValidators: true
        });

        if (!updateResult) {
          return NextResponse.json(
            { message: "Failed to update user", success: false },
            { status: 500 }
          );
        }

        const updateTransactionData = {
          customerId,
          subscription_status: "ended",
          subscription_type: planName,
          trial_status: "ended",
        };

        const updateTransactionResult = await GlobalPayment.findByIdAndUpdate(transactionId, updateTransactionData, {
          new: true,
          runValidators: true
        });

        if (!updateTransactionResult) {
          return NextResponse.json(
            { message: "Failed to update global payment", success: false },
            { status: 500 }
          );
        }
      }

      console.log(`Subscription expired: user ${userId}, plan: ${planName}, status: ${orderStatus}`);
      return NextResponse.json(
        { message: "Subscription expired processed successfully", success: true },
        { status: 200 }
      );
    }

    // Handle unrecognized event types
    else {
      console.log(`Unhandled event type: ${eventType}`);
      return NextResponse.json(
        { message: "Event type not handled", success: true },
        { status: 200 }
      );
    }

  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      {
        message: "Internal server error",
        success: false,
        error: process.env.NODE_ENV === 'development' ? error : undefined
      },
      { status: 500 }
    );
  }
}