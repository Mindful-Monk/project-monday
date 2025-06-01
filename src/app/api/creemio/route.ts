import axios from "axios";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {

    try {
        const { productId, userId, userEmail, credits } = await request.json();

        // let credits

        //   switch (productId) {
        //     case "prod_5BbwTMRrrsgEpshanjV70e":
        //       credits = 24;
        //       break;
      
        //     case "prod_77rWhlvGTXIlYrtIZfCiPe":
        //       credits = 60;
        //       break;
      
        //     case "prod_73LIjXBnmrCD32OccjE0vm":
        //       credits = 120;
        //       break;
      
        //     case "prod_1bzwdsYOVgJR3NP5Qe38mB":
        //       credits = 260;
        //       break;
      
        //     default:
        //       throw new Error("Plan not found");
        //   }

        const response = await axios.post(
            "https://test-api.creem.io/checkouts",
            {
                product_id: "prod_1cvErV0CbQbtN8U8IKWDAq",
                request_id: "iykiykii68iujj",
            //     customer: {
            // "email": userEmail.toString()
          },
        //         metadata: {
        //         "credits": credits.toString()
        //   }
            // },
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
