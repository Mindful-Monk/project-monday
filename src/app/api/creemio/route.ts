import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {

    try {
        const { productId, userId, userEmail, credits } = await request.json();

        const response = await axios.post(
            "https://api.creem.io/v1/checkouts",
            {
                product_id: productId,
                request_id: userId,
                success_url: `http://localhost:3000/payment-success?credits=${credits}`,
                customer: {
            "email": userEmail.toString()
          },
                metadata: {
                "credits": credits.toString()
          }
            },
            {
                headers: { "x-api-key": process.env.CREEMIO_API_KEY }
            }
        );
        const checkoutUrl = response.data
        console.log("Here is creemio response in api: ", response.data)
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
        return NextResponse.json(
            {
              message: "Failed to create checkout url",
              success: false,
            },
            { status: 500 }
          );
    }
}