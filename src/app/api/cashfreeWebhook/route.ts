import dbConnect from '@/dbConnect/dbConnect';
import IndianPayment from '@/models/indianPayment.model';
import User from '@/models/user.model';
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {

    const rawBody = await req.text();

    const headers = req.headers;
    const receivedSignature = headers.get('x-webhook-signature') || '';
    const timestamp = headers.get('x-webhook-timestamp') || '';

    const secretKey = process.env.CASHFREE_SECRET_KEY;
    if (!secretKey) {
      console.error('Missing CASHFREE_WEBHOOK_SECRET in environment');
      return NextResponse.json({ message: 'Configuration error: Missing secret key' }, { status: 500 });
    }

    const signedPayload = timestamp + rawBody;

    const generatedSignature = crypto
      .createHmac('sha256', secretKey)
      .update(signedPayload)
      .digest('base64');

    if (generatedSignature !== receivedSignature) {
      console.warn('Signature mismatch.');
      // console.log('Received Signature:', receivedSignature);
      // console.log('Generated Signature:', generatedSignature);
      // console.log('Timestamp used:', timestamp);
      return NextResponse.json({ message: 'Unauthorized - Signature mismatch' }, { status: 401 });
    }

    const body = JSON.parse(rawBody);
    const data = body.data;

    const orderId = data.order.order_id;
    const paymentStatus = data.payment.payment_status;
    const paymentAmount = data.payment.payment_amount;
    const paymentTime = data.payment.payment_time;
    const userId = data.customer_details?.customer_id;
    const credits = parseInt(data.order.order_tags?.credits || '0', 10);
    const planName = data.order.order_tags?.planName || '';

    if (paymentStatus !== 'SUCCESS') {
      console.log(`Payment status is ${paymentStatus}, not SUCCESS. Order ID: ${orderId}`);
      return NextResponse.json({ message: `Payment not successful, status: ${paymentStatus}`, success: false }, { status: 200 });
    }

    await dbConnect();

    const payment = await IndianPayment.findOne({ orderId: orderId });
    if (!payment) {
      console.warn(` Order ID ${orderId} not found in database.`);
      return NextResponse.json({ message: 'Order not found in database', success: false }, { status: 404 });
    }

    if (payment.creditsAdded) {
      // console.log(`✅ Credits already added for Order ID ${orderId}. Skipping duplicate.`);
      return NextResponse.json({ message: 'Already processed', success: true }, { status: 200 });
    }

    payment.payment_status = paymentStatus;
    payment.payment_amount = paymentAmount;
    payment.payment_time = paymentTime;
    payment.creditsAdded = true;
    await payment.save();

    const user = await User.findById(userId);
    if (!user) {
      console.warn(`User ID ${userId} not found for Order ID ${orderId}.`);
      // Consider how to handle this - should the payment be reverted or marked for manual review?
      // For now, we'll log and proceed as the payment itself was successful with Cashfree.
      // Depending on business logic, you might want to return an error or a specific status.
      return NextResponse.json({ message: 'User not found, but payment processed. Requires review.', success: false }, { status: 404 });
    }

    user.credits = (user.credits || 0) + credits;

    user.subscriptionPlan = planName;
    user.subscriptionStatus = 'active';


    await user.save();

    // console.log(`🎉 Credits added successfully for User ID ${userId}, Order ID ${orderId}.`);
    return NextResponse.json({ message: 'Credits added successfully', success: true }, { status: 200 });

  } catch (error: any) {
    console.error('Webhook processing failed:', error);
    let errorMessage = 'Internal Server Error';
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    if (error instanceof SyntaxError) {
      console.error('Failed to parse rawBody:', error);
      return NextResponse.json({ message: 'Invalid request body format', success: false }, { status: 400 });
    }
    return NextResponse.json({ message: errorMessage, success: false }, { status: 500 });
  }
}