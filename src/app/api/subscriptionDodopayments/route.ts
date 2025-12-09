import dbConnect from "@/dbConnect/dbConnect";
import OneTimeGlobalPayment from "@/models/oneTimeGlobalPayment.model";
import axios, { AxiosError } from "axios";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import GlobalPayment from "@/models/globalPayment.model";
const { v4: uuidv4 } = require('uuid');

interface CheckoutRequest {
    productId: string;
    userId: string;
    userEmail: string;
}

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

        await dbConnect();

        // Validate environment configuration
        if (!process.env.DODOPAYMENTS_API_KEY) {
            console.error("DODOPAYMENTS_API_KEY not configured");
            return NextResponse.json(
                { message: "Payment system not configured", success: false },
                { status: 500 }
            );
        }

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

        console.log("This is product id: ", productId)

        const redirectUrl = "https://neamx.com/dashboard"
        const recieptId = `RCPT-${Date.now()}-${uuidv4()}`;
        let data

        try {
            const response = await fetch(`https://checkout.dodopayments.com/buy/${productId}?quantity=1&email=${userEmail}&redirect_url=${redirectUrl}&metadata_userId=${userId}&metadata_recieptId=${recieptId}`,

                // const response = await fetch(`https://test.checkout.dodopayments.com/buy/${productId}?quantity=1&email=${userEmail}&redirect_url=${redirectUrl}&metadata_userId=${userId}&metadata_recieptId=${recieptId}`,     // -------- for test (2/3) -------
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${process.env.DODOPAYMENTS_API_KEY}`,
                        "Content-Type": "application/json",
                    },
                }
            )

            data = response.url

        } catch (error) {
            if (axios.isAxiosError(error)) {
                const axiosError = error as AxiosError;
                console.error("Dodopayments API error:", {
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
            console.error("Unexpected error calling dodopayments:", error);
            throw error;
        }

        // Save payment record
        try {
            const paymentData = {
                recieptId,
                productId,
                paymentStatus: "PENDING",
                paymentAmount: 0,
                creditsAdded: false,
                credits: 0,
                userId,
            };

            const savedPayment = await GlobalPayment.create(paymentData);
            console.log(`Payment record created: ${savedPayment._id}`);
        } catch (error) {
            console.error("Failed to save payment record:", error);
            console.error(
                `WARNING: Checkout created but payment record failed for recieptId=${recieptId}`
            );
        }

        return NextResponse.json(
            {
                message: "Checkout created successfully",
                success: true,
                data,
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
