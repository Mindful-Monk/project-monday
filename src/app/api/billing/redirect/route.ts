import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/options";
import User from "@/models/user.model";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Check session first
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    // Validate origin
    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // Validate environment configuration
    if (!process.env.DODOPAYMENTS_API_KEY) {
      console.error("DODOPAYMENTS_API_KEY not configured");
      return NextResponse.json(
        { message: "Payment system not configured", success: false },
        { status: 500 }
      );
    }


    const userId = session?.user.id


    const user = await User.findById(userId)

    const customerId = user.customerId;
    // console.log("This is customerId: ", customerId)

    const response = await fetch(
      `https://live.dodopayments.com/customers/${customerId}/customer-portal/session`,
      // `https://test.dodopayments.com/customers/${customerId}/customer-portal/session`,    // ----- for test ------
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.DODOPAYMENTS_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const text = await response.text();
      console.error("DodoPayments API Error:", response.status, text);
      return NextResponse.json(
        { success: false, message: `DodoPayments error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    // console.log("Customer Portal Link:", data.link);

    return NextResponse.json({ success: true, link: data.link });

  } catch (error: any) {
    console.error("Error creating portal session:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
