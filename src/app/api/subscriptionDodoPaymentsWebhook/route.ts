import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import { Webhook } from "standardwebhooks";
import OneTimeGlobalPayment from "@/models/oneTimeGlobalPayment.model";
import GlobalPayment from "@/models/globalPayment.model";

const PRODUCT_CREDITS_MAP: Record<string, number> = {
  "pdt_ouLHaLYnUHA1fVDWFsCqE": 30,
  "pdt_FVbWHN6kHsAcacdpPv5hx": 30,          // ----------- for test (3/3) -----------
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
    console.log("Webhook data: ", data)
    console.log("Webhook Payload :", payload);
    console.log("Webhook Event Type:", eventType);
    
    if (eventType === "subscription.active") {
        // Handle subscription active
        const customerId = payload?.customer?.customer_id;
        const productId = payload?.product_id;
        const userId = payload?.metadata?.userId;
        const recieptId = payload?.metadata?.recieptId
        const totalAmount = payload?.recurring_pre_tax_amount;
        const subscriptionId = payload?.subscription_id;
        const subscriptionStatus = payload?.status;
        const subscriptionPlanId = payload?.product_id;
        const subscriptionEnd = payload?.next_billing_date;
        

        console.log("Payload Product Id:", productId);
        
        if (!customerId || !productId || !userId) {
          console.error("Missing customerId or productId in subscription.active payload");
          return NextResponse.json(
            { message: "Missing info for subscription.active", success: false },
            { status: 400 }
          );
        }
  
        const credits = PRODUCT_CREDITS_MAP[productId];
        if (!credits) {
          console.error("Unknown product ID for renewal:", productId);
          return NextResponse.json(
            { message: "Unknown product", success: false },
            { status: 400 }
          );
        }
  
        // Find user by customerId
        const user = await User.findOne({ userId });
        if (!user) {
          console.error(`User not found for userId: ${userId}`);
          return NextResponse.json(
            { message: "User not found", success: false },
            { status: 404 }
          );
        }
  
        // Idempotency check: Check if we already processed this transaction
        const existingPayment = await GlobalPayment.findOne({ recieptId: recieptId });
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


              user.credits = (user.credits || 0) + credits;
              user.customerId = customerId;
              user.subscriptionId = subscriptionId;
              user.subscriptionStatus = subscriptionStatus;
              user.subscriptionPlanId = subscriptionPlanId;
              user.subscriptionEnd = subscriptionEnd;
              await user.save();
  
              existingPayment.paymentStatus = "paid";
              existingPayment.paymentAmount = totalAmount;
              existingPayment.creditsAdded = true;
              existingPayment.credits = credits
              existingPayment.subscriptionId = subscriptionId
              existingPayment.subscriptionStatus = subscriptionStatus
              existingPayment.subscriptionPlanId = subscriptionPlanId
              existingPayment.subscriptionEnd = subscriptionEnd
          
              await existingPayment.save();
          
  
        console.log(`Subscription added for user ${user._id}, added ${credits} credits`);
  
        return NextResponse.json(
          { message: "Subscription Active processed successfully", success: true },
          { status: 200 }
        );
  
      }

    else if (eventType === "subscription.renewed") {
        // Handle subscription renewal
        const customerId = payload?.customer?.customer_id;
        const productId = payload?.product_cart?.[0]?.product_id; // Or however Dodo sends product info on renewal
        const totalAmount = payload?.total_amount;
        const transactionId = payload?.payment_id; // Assuming Dodo sends a unique payment/transaction ID
  
        if (!customerId || !productId) {
          console.error("Missing customerId or productId in renewal payload");
          return NextResponse.json(
            { message: "Missing info for renewal", success: false },
            { status: 400 }
          );
        }
  
        const credits = PRODUCT_CREDITS_MAP[productId];
        if (!credits) {
          console.error("Unknown product ID for renewal:", productId);
          return NextResponse.json(
            { message: "Unknown product", success: false },
            { status: 400 }
          );
        }
  
        // Find user by customerId
        const user = await User.findOne({ customerId: customerId });
        if (!user) {
          console.error(`User not found for customerId: ${customerId}`);
          return NextResponse.json(
            { message: "User not found", success: false },
            { status: 404 }
          );
        }
  
        // Idempotency check: Check if we already processed this transaction
        // We might need to store transactionId in OneTimeGlobalPayment or a new model
        // For now, let's assume we create a new OneTimeGlobalPayment for the renewal
        const existingRenewal = await OneTimeGlobalPayment.findOne({ paymentId: transactionId });
        if (existingRenewal) {
          console.log(`Duplicate renewal webhook for transaction ${transactionId}, skipping`);
          return NextResponse.json(
            { message: "Already processed", success: true },
            { status: 200 }
          );
        }
  
        // Create new payment record for history
        await OneTimeGlobalPayment.create({
          userId: user._id,
          paymentId: transactionId,
          paymentStatus: "paid",
          paymentAmount: totalAmount,
          creditsAdded: true,
          credits: credits,
          productId: productId,
          type: "renewal" // Optional: if you have a type field
        });
  
        // Add credits
        user.credits = (user.credits || 0) + credits;
        await user.save();
  
        console.log(`Renewed subscription for user ${user._id}, added ${credits} credits`);
  
        return NextResponse.json(
          { message: "Renewal processed successfully", success: true },
          { status: 200 }
        );
      }

    else if (eventType === "payment.succeeded") {
      const productId = payload?.product_cart?.[0]?.product_id;
      const userId = payload?.metadata?.userId;
      const totalAmount = payload?.total_amount;
      const recieptId = payload?.metadata?.recieptId;
      const customerId = payload?.customer?.customer_id;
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

      const existingPayment = await OneTimeGlobalPayment.findOne({ recieptId: recieptId });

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
      existingPayment.credits = credits;

      await existingPayment.save();

      return NextResponse.json(
        { message: "Credits added successfully", success: true, creditsAdded: credits },
        { status: 200 }
      );

    }  else {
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
