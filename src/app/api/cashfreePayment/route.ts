import { INDIA_PRODUCTS } from '@/lib/paymentProducts';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import dbConnect from "@/dbConnect/dbConnect";
import { NextRequest, NextResponse } from "next/server";
import IndianPayment from "@/models/indianPayment.model"

export async function POST(req: NextRequest) {

  // console.log("Request received");

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
  if (req.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  try {
    let body;
    try { body = await req.json(); } catch { return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400 }); }
    const { productId, customer_phone } = body || {};
    if (typeof productId !== 'string' || !Object.hasOwn(INDIA_PRODUCTS, productId) || typeof customer_phone !== 'string' || !/^\+?[0-9]{10,15}$/.test(customer_phone)) {
      return NextResponse.json({ success: false, message: 'Choose a valid plan and phone number.' }, { status: 400 });
    }
    const customer_id = session.user.id;

    const { credits, amount: order_amount, plan: planName } = INDIA_PRODUCTS[productId];

    const options = {
      method: 'POST',
      headers: {
        'x-api-version': '2023-08-01',
        'x-client-id': process.env.CASHFREE_APP_ID!,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY!,
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({ order_currency: 'INR', order_amount, customer_details: { customer_id, customer_phone }, order_tags: { credits: String(credits), planName } }),
      signal: AbortSignal.timeout(15_000),
    };

    const cashfreeResponse = await fetch('https://api.cashfree.com/pg/orders', options);

    if (!cashfreeResponse.ok) {
      const errorData = await cashfreeResponse.json();
      console.error("Cashfree API error:", cashfreeResponse.status, errorData);

      return NextResponse.json(
        {
          success: false,
          message: "Cashfree API returned an error.",
        },
        { status: cashfreeResponse.status }
      );
    }

    const responseData = await cashfreeResponse.json();

    // console.log("Cashfree API successful response:", responseData);

    const orderId = responseData.order_id

    await dbConnect()

    const paymentData = {
      orderId,
      payment_status: "PENDING",
      payment_amount: 0,
      order_amount,
      credits,
      userId: customer_id,
    }

    const savedIndianPayment = await IndianPayment.create(paymentData)

    // console.log("This is savedIndianPayment ", savedIndianPayment)

    return NextResponse.json({
      success: true,
      message: "Order created successfully!",
      data: responseData,
    }, { status: 200 });

  } catch (error: any) {
    console.error("Error in order creation:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Could not create the order. Please try again.",
      },
      { status: 500 }
    );

  }

}