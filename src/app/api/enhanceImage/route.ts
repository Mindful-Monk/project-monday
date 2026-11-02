import { NextResponse } from 'next/server';

/** Retired: no uploads, job creation, credit deductions or image writes. */
export async function POST() {
    return NextResponse.json({ success: false, message: 'Image enhancement is no longer available.' }, { status: 410, headers: { 'Cache-Control': 'private, no-store' } });
}
