import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/options';
import dbConnect from '@/dbConnect/dbConnect';
import User from '@/models/user.model';
import { toolUsage } from '@/lib/toolUsage';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ success: false, message: 'Sign in again to check your allowance.' }, { status: 401 });
    if (request.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) return NextResponse.json({ success: false, message: 'Refresh this page and try again.' }, { status: 403 });
    await dbConnect();
    const user = await User.findById(session.user.id);
    if (!user) return NextResponse.json({ success: false, message: 'Account not found. Sign in again.' }, { status: 404 });
    return NextResponse.json({ success: true, ...toolUsage(user) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Could not read daily allowance:', error);
    return NextResponse.json({ success: false, message: 'Could not check your allowance. Refresh this page and try again.' }, { status: 500 });
  }
}
