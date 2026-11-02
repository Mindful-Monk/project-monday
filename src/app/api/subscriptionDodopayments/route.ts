import { SUBSCRIPTION_PRODUCTS } from '@/lib/paymentProducts';
import dbConnect from "@/dbConnect/dbConnect";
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
        if (!session?.user?.id || !session.user.email) {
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
        const validation = validateCheckoutRequest({ ...body, userId: session.user.id, userEmail: session.user.email });

        if (!validation.valid) {
            console.warn("Invalid checkout request:", validation.error);
            return NextResponse.json(
                { message: validation.error, success: false },
                { status: 400 }
            );
        }

        const { productId, userId, userEmail } = validation.data!;
        if (!Object.hasOwn(SUBSCRIPTION_PRODUCTS, productId)) {
            return NextResponse.json({ success: false, message: 'Unknown product.' }, { status: 400 });
        }


        const redirectUrl = `${process.env.NEXT_PUBLIC_API_URL || "https://neamx.com"}/thumbnail`
        const recieptId = `RCPT-${Date.now()}-${uuidv4()}`;
        let data

        try {
            const checkoutUrl = new URL(`https://checkout.dodopayments.com/buy/${productId}`);
            checkoutUrl.search = new URLSearchParams({ quantity: '1', email: userEmail, redirect_url: redirectUrl, metadata_userId: userId, metadata_recieptId: recieptId }).toString();
            const response = await fetch(checkoutUrl, {
              method: 'POST',
              headers: { Authorization: `Bearer ${process.env.DODOPAYMENTS_API_KEY}`, 'Content-Type': 'application/json' },
              signal: AbortSignal.timeout(15_000),
            });
            if (!response.ok) throw new Error('Payment provider unavailable.');
            data = response.url;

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
            throw error;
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
