import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import axios, { AxiosError } from "axios";
import User from "@/models/user.model";
import dbConnect from "@/dbConnect/dbConnect";
import { authOptions } from "../../auth/[...nextauth]/options";

// Types
interface CreemBillingResponse {
  customer_portal_link?: string;
  billing_url?: string;
  [key: string]: any;
}

// Environment configuration
const CREEM_CONFIG = {
  apiUrl: "https://api.creem.io/v1/customers/billing",
  // apiUrl: "https://test-api.creem.io/v1/customers/billing",                      //this is for test
  apiKey: process.env.CREEMIO_API_KEY,
  trustedDomains: ["creem.io", "test-creem.io"], // Whitelist for URL validation
};

const API_TIMEOUT = 10000; // 10 seconds

// Simple in-memory rate limiter
// NOTE: For production with multiple instances, use Redis or similar
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface LeanUser {
  _id: string;
  customerId?: string;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 5; // Max 5 requests per minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);
  
  // Reset if window expired
  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(userId, { 
      count: 1, 
      resetTime: now + RATE_LIMIT_WINDOW 
    });
    return true;
  }
  
  // Check limit
  if (entry.count >= MAX_REQUESTS) {
    return false;
  }
  
  // Increment counter
  entry.count++;
  return true;
}

// Cleanup old entries (called on-demand, not with setInterval)
function cleanupRateLimitMap(): void {
  const now = Date.now();
  for (const [key, value] of rateLimitMap.entries()) {
    if (now > value.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}

// Validate billing URL is from trusted domain
function isValidBillingUrl(url: string): boolean {
  try {
    const parsedUrl = new URL(url);
    
    // Check if hostname ends with any trusted domain
    return CREEM_CONFIG.trustedDomains.some(domain => 
      parsedUrl.hostname === domain || parsedUrl.hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    // Authenticate user
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Authentication required", success: false },
        { status: 401 }
      );
    }

    const userEmail = session.user.email.toLowerCase().trim();

    // Connect to database
    await dbConnect();

    // Validate environment configuration
    if (!CREEM_CONFIG.apiKey) {
      console.error("CREEMIO_API_KEY not configured");
      return NextResponse.json(
        { message: "Service configuration error", success: false },
        { status: 500 }
      );
    }

    // Find user and get customer ID
    const user = await User.findOne({ 
      email: userEmail 
    }).select("customerId _id").lean<LeanUser>();

    if (!user) {
      console.warn(`User not found for email: ${userEmail.substring(0, 3)}***`);
      return NextResponse.json(
        { message: "User not found", success: false },
        { status: 404 }
      );
    }

    // Check if user has customer ID
    if (!user.customerId) {
      console.log(`User ${user._id} has no customer ID`);
      return NextResponse.json(
        { 
          message: "No billing account found. Please make a purchase first.", 
          success: false 
        },
        { status: 400 }
      );
    }

    // Rate limiting
    cleanupRateLimitMap(); // Cleanup before checking
    
    if (!checkRateLimit(user._id.toString())) {
      console.warn(`Rate limit exceeded for user: ${user._id}`);
      return NextResponse.json(
        { 
          message: "Too many requests. Please try again in a minute.", 
          success: false 
        },
        { status: 429 }
      );
    }

    // Request billing portal URL from Creem.io
    let billingResponse: CreemBillingResponse;
    
    try {
      const response = await axios.post<CreemBillingResponse>(
        CREEM_CONFIG.apiUrl,
        {
          customer_id: user.customerId,
        },
        {
          headers: { 
            "x-api-key": CREEM_CONFIG.apiKey,
            "Content-Type": "application/json",
          },
          timeout: API_TIMEOUT,
        }
      );

      billingResponse = response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError;
        const status = axiosError.response?.status;

        console.error("Creem.io API error:", {
          userId: user._id,
          customerId: user.customerId,
          status,
          message: axiosError.message,
        });

        // Handle specific error cases
        if (status === 404) {
          return NextResponse.json(
            { message: "Billing account not found", success: false },
            { status: 404 }
          );
        }

        if (status === 401 || status === 403) {
          // Don't expose auth failures to user
          console.error("Creem.io authentication failed");
          return NextResponse.json(
            { message: "Service temporarily unavailable", success: false },
            { status: 503 }
          );
        }

        return NextResponse.json(
          { message: "Billing service temporarily unavailable", success: false },
          { status: 503 }
        );
      }

      // Non-Axios error
      console.error("Unexpected error calling Creem.io:", error);
      throw error;
    }

    // Extract and validate billing URL
    const billingUrl = billingResponse.customer_portal_link || 
                       billingResponse.billing_url;
    
    if (!billingUrl || typeof billingUrl !== "string") {
      console.error("No billing URL in response:", {
        userId: user._id,
        hasPortalLink: !!billingResponse.customer_portal_link,
        hasBillingUrl: !!billingResponse.billing_url,
      });
      
      return NextResponse.json(
        { message: "Failed to generate billing URL", success: false },
        { status: 500 }
      );
    }

    // Validate URL is from trusted domain
    if (!isValidBillingUrl(billingUrl)) {
      console.error("Invalid billing URL received:", {
        userId: user._id,
        urlDomain: new URL(billingUrl).hostname,
      });
      
      return NextResponse.json(
        { message: "Invalid billing URL received", success: false },
        { status: 500 }
      );
    }

    console.log(`Billing URL generated for user ${user._id}`);
    
    return NextResponse.json(
      { 
        message: "Billing portal ready", 
        success: true,
        billingUrl,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Billing redirect error:", error);
    
    // Don't expose error details in production
    const errorResponse: any = {
      message: "Internal server error", 
      success: false,
    };

    // Only include error details in development
    if (process.env.NODE_ENV === "development") {
      errorResponse.error = error instanceof Error ? error.message : String(error);
    }

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// Note: Manual cleanup function removed to comply with Next.js Route requirements
// The cleanupRateLimitMap() is called on-demand within the POST handler
// For testing, you can access the rateLimitMap directly if needed