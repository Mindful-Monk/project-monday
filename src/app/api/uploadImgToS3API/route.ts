import { NextResponse } from 'next/server';

/** Retired legacy endpoint. Uploads use the authenticated, bounded /api/uploads API. */
export async function POST() {
  return NextResponse.json({ success: false, message: 'Use the authenticated uploads endpoint to upload an image.' }, {
    status: 410, headers: { 'Cache-Control': 'private, no-store' },
  });
}
