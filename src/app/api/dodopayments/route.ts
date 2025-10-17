import dbConnect from "@/dbConnect/dbConnect";
import OneTimeGlobalPayment from "@/models/oneTimeGlobalPayment.model";
import axios, { AxiosError } from "axios";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";

// Types
interface CheckoutRequest {
  productId: string;
  userId: string;
  userEmail: string;
}

interface CreemCheckoutResponse {
  id: string;
  url: string;
  [key: string]: any;
}

// Product configuration - move to config file or database in real production
const PRODUCT_CREDITS_MAP: Record<string, number> = {
  prod_1cvErV0CbQbtN8U8IKWDAq: 30,
  prod_Ft4WKaxpswNuKvib0qApC: 133,
  prod_5WNtnHvbBJfYDPc1UqcdFg: 530,
  prod_2dMAyU00glhtpHLDwlAmzZ: 1800,
};

// Environment configuration
const CREEM_CONFIG = {
  // apiUrl: "https://api.creem.io/v1/checkouts",
  apiUrl: "https://checkout.dodopayments.com/buy/{productid}",                                 //this is for test 
  apiKey: process.env.CREEMIO_API_KEY,
  testProductId: "prod_2RU7hSv5iMoNBwvwqc5obj",
};

// Validation helpers
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateCheckoutRequest(data: any): {
  valid: boolean;
  error?: string;
  data?: CheckoutRequest;
} {
  if (!data.productId || typeof data.productId !== "string") {
    return { valid: false, error: "Invalid or missing productId" };
  }

  if (!data.userId || typeof data.userId !== "string") {
    return { valid: false, error: "Invalid or missing userId" };
  }

  if (!data.userEmail || typeof data.userEmail !== "string") {
    return { valid: false, error: "Invalid or missing userEmail" };
  }

  if (!validateEmail(data.userEmail)) {
    return { valid: false, error: "Invalid email format" };
  }

  return {
    valid: true,
    data: {
      productId: data.productId,
      userId: data.userId,
      userEmail: data.userEmail,
    },
  };
}

function getCreditsForProduct(productId: string): number {
  const credits = PRODUCT_CREDITS_MAP[productId];
  if (!credits) {
    throw new Error(`Unknown product: ${productId}`);
  }
  return credits;
}

// Main handler
export async function POST(request: NextRequest) {
  try {

     // Check session first
        const session = await getServerSession(authOptions);
        if (!session) {
          return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }
        // Validate origin
        const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
        if (request.headers.get("origin") !== allowedOrigin) {
          return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
        }
    

    // Connect to database early to fail fast
    await dbConnect();

    // Validate environment configuration
    if (!CREEM_CONFIG.apiKey) {
      console.error("CREEMIO_API_KEY not configured");
      return NextResponse.json(
        { message: "Payment system not configured", success: false },
        { status: 500 }
      );
    }

    // Parse and validate request
    const body = await request.json();
    const validation = validateCheckoutRequest(body);

    if (!validation.valid) {
      console.warn("Invalid checkout request:", validation.error);
      return NextResponse.json(
        { message: validation.error, success: false },
        { status: 400 }
      );
    }

    const { productId, userId, userEmail } = validation.data!;

    // Get credits for product
    let credits: number;
    try {
      credits = getCreditsForProduct(productId);
    } catch (error) {
      console.error(`Invalid product ID: ${productId}`);
      return NextResponse.json(
        { message: "Invalid product selected", success: false },
        { status: 400 }
      );
    }

    // Determine which product ID to use (for testing)
    const effectiveProductId = productId;
    // const effectiveProductId = CREEM_CONFIG.testProductId;      //this is for test 

    // console.log(
    //   `Creating checkout: userId=${userId}, productId=${productId}, credits=${credits}`
    // );

    // Create checkout with Creem.io
    let checkoutResponse: CreemCheckoutResponse;
    try {
      const response = await axios.post( `https://checkout.dodopayments.com/buy/pdt_r1aB9QupNsrVLDQIsP75Q`,
        {
          redirect_url: "http://localhost:3000/",
          email: userEmail,
          metadata_credits: credits.toString(),
          metadata_originalProductId: productId,
        },
        {
          headers: { 
            "x-api-key": CREEM_CONFIG.apiKey,
            "Content-Type": "application/json",
          },
          timeout: 10000, // 10 second timeout
        }
      );

      checkoutResponse = response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        console.error("Creem.io API error:", {
          status: axiosError.response?.status,
          data: axiosError.response?.data,
          message: axiosError.message,
        });

        return NextResponse.json(
          {
            message: "Payment provider unavailable. Please try again later.",
            success: false,
          },
          { status: 503 }
        );
      }

      console.error("Unexpected error calling Creem.io:", error);
      throw error;
    }

    const objectId = checkoutResponse.id;
    const checkoutUrl = checkoutResponse.url || checkoutResponse;

    // console.log(`Checkout created: objectId=${objectId}`);

    // Save payment record
    try {
      const paymentData = {
        productId,
        objectId,
        paymentStatus: "PENDING",
        paymentAmount: 0,
        creditsAdded: false,
        credits,
        userId,
      };

      const savedPayment = await OneTimeGlobalPayment.create(paymentData);
      // console.log(`Payment record created: ${savedPayment._id}`);
    } catch (error) {
      console.error("Failed to save payment record:", error);
      // Note: Checkout already created with Creem.io
      // We should still return success, but log the error
      // The webhook will handle reconciliation
      console.error(
        `WARNING: Checkout created but payment record failed for objectId=${objectId}`
      );
    }

    return NextResponse.json(
      {
        message: "Checkout created successfully",
        success: true,
        checkoutUrl,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Checkout creation error:", error);

    return NextResponse.json(
      {
        message: "Failed to create checkout. Please try again.",
        success: false,
      },
      { status: 500 }
    );
  }
}