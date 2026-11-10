import { INDIA_PRODUCTS } from '@/lib/paymentProducts';
import { grantPurchasedCredits } from '@/lib/creditBalance';
import { sameCredits } from '@/lib/credits';
import { withDatabaseTransaction } from '@/lib/databaseTransaction';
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

    const expected = Buffer.from(generatedSignature, 'base64');
    const received = Buffer.from(receivedSignature, 'base64');
    if (received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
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

    if (paymentStatus !== 'SUCCESS') {
      console.log(`Payment status is ${paymentStatus}, not SUCCESS. Order ID: ${orderId}`);
      return NextResponse.json({ message: `Payment not successful, status: ${paymentStatus}`, success: false }, { status: 200 });
    }

    await dbConnect();

    return await withDatabaseTransaction(async billingSession => {
      const payment = await IndianPayment.findOne({ orderId: orderId }).session(billingSession);
      if (!payment) {
        console.warn(` Order ID ${orderId} not found in database.`);
        return NextResponse.json({ message: 'Order not found in database', success: false }, { status: 404 });
      }

      const product = Object.values(INDIA_PRODUCTS).find(p => sameCredits(p.credits, payment.credits) && p.amount === Number(payment.order_amount));
      if (!product || Number(paymentAmount) !== Number(payment.order_amount)) return NextResponse.json({ message: 'Payment amount does not match the order.', success: false }, { status: 400 });

      if (payment.creditsAdded) {
        // console.log(`✅ Credits already added for Order ID ${orderId}. Skipping duplicate.`);
        return NextResponse.json({ message: 'Already processed', success: true }, { status: 200 });
      }

      const user = await User.findById(payment.userId).session(billingSession);
      if (!user) {
        console.warn(`User ID ${userId} not found for Order ID ${orderId}.`);
        return NextResponse.json({ message: 'User not found. The order has not been credited.', success: false }, { status: 404 });
      }

      payment.payment_status = paymentStatus;
      payment.payment_amount = paymentAmount;
      payment.payment_time = paymentTime;
      payment.creditsAdded = true;
      await payment.save({ session: billingSession });

      grantPurchasedCredits(user, payment.credits);

      user.subscriptionPlan = product.plan;
      user.subscriptionStatus = 'active';


      await user.save({ session: billingSession });

      // console.log(`🎉 Credits added successfully for User ID ${userId}, Order ID ${orderId}.`);
      return NextResponse.json({ message: 'Credits added successfully', success: true }, { status: 200 });
    });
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
    return NextResponse.json({ message: 'Could not process this payment. Please retry.', success: false }, { status: 500 });
  }
}
