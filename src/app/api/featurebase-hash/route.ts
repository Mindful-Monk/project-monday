import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: Request) {
  const { userIdentifier } = await req.json();

  const secretKey = process.env.FEATUREBASE_IDENTITY_SECRET;
  if (!secretKey) {
    return NextResponse.json({ error: 'Missing secret key' }, { status: 500 });
  }

  const userHash = crypto
    .createHmac('sha256', secretKey)
    .update(userIdentifier)
    .digest('hex');

  return NextResponse.json({ userHash });
}