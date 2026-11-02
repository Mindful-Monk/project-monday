import { NextResponse } from 'next/server';
import { getDailyToolLimit } from '@/lib/toolUsage';

export async function GET() {
  return NextResponse.json({ success: true, dailyLimit: getDailyToolLimit() }, { headers: { 'Cache-Control': 'private, no-store' } });
}
