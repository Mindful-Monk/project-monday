import { NextResponse } from 'next/server';

/** Retired legacy image flow. Current images are saved by authenticated jobs. */
export async function POST() {
  return NextResponse.json({ success: false, message: 'This image endpoint is no longer available. Please use the thumbnail workspace.' }, {
    status: 410, headers: { 'Cache-Control': 'private, no-store' },
  });
}
