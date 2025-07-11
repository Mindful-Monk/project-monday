import dbConnect from "@/dbConnect/dbConnect";
import { NextRequest, NextResponse } from "next/server";
import IndianPayment from "@/models/indianPayment.model"

export async function POST(req: NextRequest) {

  // console.log("Request received");

  const res = await req.json()
  const {productId, customer_id, customer_phone } = res

  try {

    let credits
    let order_amount

        switch (productId) {
          case "prod_1cvErV0CbQbtN8U8IKWDAq":
            credits = 10;
            order_amount = 199;
            break;
    
          case "prod_Ft4WKaxpswNuKvib0qApC":
            credits = 22;
            order_amount = 299;
            break;
    
          case "prod_5WNtnHvbBJfYDPc1UqcdFg":
            credits = 56;
            order_amount = 599;
            break;
    
          case "prod_2dMAyU00glhtpHLDwlAmzZ":
            credits = 124;
            order_amount = 1499;
            break;
    
          default:
            throw new Error("Plan not found");
        }

    const options = {
      method: 'POST',
      headers: {
        'x-api-version': '2023-08-01',
        'x-client-id': process.env.CASHFREE_APP_ID!,
        'x-client-secret': process.env.CASHFREE_SECRET_KEY!,
        'Content-Type': 'application/json'
      },

      body: `{"order_currency":"INR","order_amount":"${order_amount}","customer_details":{"customer_id":"${customer_id}","customer_phone":"${customer_phone}"},"order_tags":{"credits":"${credits}"}}`
    };

    const cashfreeResponse = await fetch('https://api.cashfree.com/pg/orders', options);

    if (!cashfreeResponse.ok) {
      const errorData = await cashfreeResponse.json();
      console.error("Cashfree API error:", cashfreeResponse.status, errorData);

      return NextResponse.json(
        {
          success: false,
          message: "Cashfree API returned an error.",
          details: errorData,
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
        message: error.message || "Error processing the request.",
      },
      { status: 500 }
    );

  }

}