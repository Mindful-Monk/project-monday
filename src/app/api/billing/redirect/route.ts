// /app/api/billing/redirect/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import axios from "axios";
import User from "@/models/user.model";
import dbConnect from "@/dbConnect/dbConnect";

// Rate limiting for billing requests
const billingRateLimitMap = new Map<string, { count: number; resetTime: number }>();
const BILLING_RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const BILLING_RATE_LIMIT_MAX_REQUESTS = 5; // Max 5 billing redirects per minute per user

async function checkBillingRateLimit(userId: string): Promise<boolean> {
  const now = Date.now();
  const userLimit = billingRateLimitMap.get(userId);
  
  if (!userLimit || now > userLimit.resetTime) {
    billingRateLimitMap.set(userId, { count: 1, resetTime: now + BILLING_RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (userLimit.count >= BILLING_RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  
  userLimit.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Get user session (adjust this based on your auth system)
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized", success: false },
        { status: 401 }
      );
    }

    await dbConnect();

    // Find user by email and get their customer ID
    const user = await User.findOne({ 
      email: session.user.email.toLowerCase().trim() 
    }).select('customerId _id email name');

    if (!user) {
      return NextResponse.json(
        { message: "User not found", success: false },
        { status: 404 }
      );
    }

    // Check if user has a customer ID
    if (!user.customerId) {
      return NextResponse.json(
        { 
          message: "No customer ID found. Please make a purchase first to access billing.", 
          success: false 
        },
        { status: 400 }
      );
    }

    // Rate limiting
    if (!(await checkBillingRateLimit(user._id.toString()))) {
      return NextResponse.json(
        { message: "Too many billing requests. Please try again later.", success: false },
        { status: 429 }
      );
    }

    // Make request to Creem.io API
    const creemApiKey = process.env.CREEMIO_API_KEY; 
    if (!creemApiKey) {
      console.error("Missing CREEM_API_KEY environment variable");
      return NextResponse.json(
        { message: "Service configuration error", success: false },
        { status: 500 }
      );
    }

    try {
      const response = await axios.post(
        `https://api.creem.io/v1/customers/billing`,
        {
          customer_id: user.customerId,
        },
        {
          headers: { 
            "x-api-key": creemApiKey,
            "Content-Type": "application/json"
          },
          timeout: 10000 // 10 second timeout
        }
      );

      // Extract the billing URL from the response
      const billingUrl = response.data?.customer_portal_link || response.data?.billing_url;
      
      if (!billingUrl) {
        console.error("No billing URL in Creem.io response:", response.data);
        return NextResponse.json(
          { message: "Failed to get billing URL", success: false },
          { status: 500 }
        );
      }

      // Validate the URL
      try {
        new URL(billingUrl);
      } catch {
        console.error("Invalid billing URL received:", billingUrl);
        return NextResponse.json(
          { message: "Invalid billing URL received", success: false },
          { status: 500 }
        );
      }

      console.log(`Billing redirect generated for user ${user._id} (customer: ${user.customerId})`);
      
      return NextResponse.json(
        { 
          message: "Billing URL generated successfully", 
          success: true,
          billingUrl: billingUrl
        },
        { status: 200 }
      );

    } catch (creemError: any) {
      console.error("Creem.io API error:", {
        message: creemError.message,
        status: creemError.response?.status,
        data: creemError.response?.data
      });

      // Handle specific Creem.io errors
      if (creemError.response?.status === 404) {
        return NextResponse.json(
          { message: "Customer not found in billing system", success: false },
          { status: 404 }
        );
      } else if (creemError.response?.status === 401) {
        return NextResponse.json(
          { message: "API authentication failed", success: false },
          { status: 500 }
        );
      } else {
        return NextResponse.json(
          { message: "Billing service temporarily unavailable", success: false },
          { status: 503 }
        );
      }
    }

  } catch (error) {
    console.error("Billing redirect error:", error);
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

// Cleanup rate limit map periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of billingRateLimitMap.entries()) {
    if (now > value.resetTime) {
      billingRateLimitMap.delete(key);
    }
  }
}, BILLING_RATE_LIMIT_WINDOW);