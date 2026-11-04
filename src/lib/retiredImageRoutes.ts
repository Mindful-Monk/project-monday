import { NextResponse } from 'next/server';

/** Compatibility routes stay closed without parsing bodies or touching storage/billing. */
export async function retiredGenerationRoute() {
    return NextResponse.json({ success: false, message: 'This image endpoint is no longer available. Please use the thumbnail workspace.' }, {
        status: 410, headers: { 'Cache-Control': 'private, no-store' },
    });
}

export async function retiredEnhancementRoute() {
    return NextResponse.json({ success: false, message: 'Image enhancement is no longer available.' }, {
        status: 410, headers: { 'Cache-Control': 'private, no-store' },
    });
}
