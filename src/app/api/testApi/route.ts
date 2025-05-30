// app/api/faceswap/route.ts
import faceSwap from '@/lib/(imageGen)/faceSwap';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const { bufferImage, faceImage } = await req.json();

        if (!bufferImage || !faceImage) {
            return NextResponse.json({ error: "Missing bufferImage or faceImage" }, { status: 400 });
        }

        // Assuming bufferImage and faceImage are base64 strings passed from the client
        // In this case, you don't need fs.readFileSync in faceSwap, you'd pass the base64 directly
        // You'd modify the faceSwap function slightly to accept base64 directly for 'target_image'
        // if the client is sending it.

        // If bufferImage is a path on the server (e.g., after temporary upload):
        // const result = await faceSwap({ bufferImage: 'path/to/your/temp/image.jpg', faceImage });

        // If both are base64 strings from the client:
        const result = await faceSwap({ bufferImage, faceImage }); // Adjust faceSwap to handle base64 directly

        return NextResponse.json(result, { status: 200 });
    } catch (error: any) {
        console.error("API Route error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}