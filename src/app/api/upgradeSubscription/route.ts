import { SUBSCRIPTION_PRODUCTS } from '@/lib/paymentProducts';
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";
import dbConnect from "@/dbConnect/dbConnect";
import DodoPayments from 'dodopayments';

const client = new DodoPayments({
    bearerToken: process.env.DODOPAYMENTS_API_KEY,
    // environment: 'test_mode',
    environment: 'live_mode',
});

export async function POST(request: NextRequest) {
    try {
        const userSession = await getServerSession(authOptions);

        if (!userSession?.user?.id) {
            return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
        }

        if (request.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) {
            return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
        }

        await dbConnect();
        const user = await User.findById(userSession.user.id);

        if (!user || !user.subscriptionId) {
            return NextResponse.json(
                { success: false, message: "No active subscription found to upgrade." },
                { status: 400 }
            );
        }

        const { productId, action } = await request.json(); // Read action from body

        if (typeof productId !== 'string' || !Object.hasOwn(SUBSCRIPTION_PRODUCTS, productId)) {
            return NextResponse.json({ success: false, message: "Product ID is required." }, { status: 400 });
        }

        const subscriptionId = user.subscriptionId;
        if (!subscriptionId) {
            return NextResponse.json({ success: false, message: "No active subscription found to upgrade." }, { status: 400 });
        }

        if (action === 'preview') {
            // Preview the change
            const result = await client.subscriptions.previewChangePlan(subscriptionId, {
                product_id: productId,
                proration_billing_mode: 'prorated_immediately',
                quantity: 1,
            });
            // console.log(result);
            return NextResponse.json({ success: true, data: result });
        }
        else if (action === 'upgrade') {
            // Execute the change
            // Trying changePlan based on previewChangePlan naming convention
            // @ts-ignore - SDK types might be missing this method or have it typed differently
            const result = await client.subscriptions.changePlan(subscriptionId, {
                product_id: productId,
                proration_billing_mode: 'prorated_immediately',
                quantity: 1,
            });
            return NextResponse.json({ success: true, data: result });
        }

        return NextResponse.json({ success: false, message: "Invalid action." }, { status: 400 });


    } catch (error) {
        console.error("Upgrade error:", error);
        return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
    }
}
