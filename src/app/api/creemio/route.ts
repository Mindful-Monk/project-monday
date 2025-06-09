import dbConnect from "@/dbConnect/dbConnect";
import axios from "axios";
import { NextRequest, NextResponse } from "next/server";
import GlobalPayment from "@/models/globalPayment.model"

export async function POST(request: NextRequest) {

    try {
        const { planId, userId, userEmail, credits, planName } = await request.json();

        await dbConnect()

    const transactionData = {
      userId,
      payment_status: "PENDING",
      subscription_status: "NON-ACTIVE",
      subscription_type: planName,

    }

    const transaction = await GlobalPayment.create(transactionData)
    const transactionId = transaction._id.toString()


        const response = await axios.post(
            "https://api.creem.io/v1/checkouts",
            {
                product_id: planId,
                request_id: userId,
                customer: {
            "email": userEmail.toString()
          },
                metadata: {
                "userId": userId,
                "credits": credits.toString(),
                "planName": planName,
                "transactionId": transactionId
          }
            },
            {
                headers: { "x-api-key": process.env.CREEMIO_API_KEY }
            }
        );
        const checkoutUrl = response.data


        // console.log("Here is creemio response in api: ", response.data)
        return NextResponse.json(
                {
                  message: "Checkout url created successfully",
                  success: true,
                  checkoutUrl
                },
                { status: 200 }
              );
    } catch (error: any) {
        console.error("Creem.io API error:", error.response?.data || error.message);
        console.error("Creem.io API error:", error);
        return NextResponse.json(
            {
              message: "Failed to create checkout url",
              success: false,
            },
            { status: 500 }
          );
    }
}
