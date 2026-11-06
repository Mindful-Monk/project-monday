import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '../../auth/[...nextauth]/options';
import User from '@/models/user.model';
import dbConnect from '@/dbConnect/dbConnect';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    if (request.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }
    if (!process.env.DODOPAYMENTS_API_KEY) {
      return NextResponse.json({ success: false, message: 'Payment system not configured' }, { status: 500 });
    }
    await dbConnect();
    const user = await User.findById(session.user.id).select('customerId');
    if (!user?.customerId) return NextResponse.json({ success: false, message: 'No billing account was found.' }, { status: 404 });
    const response = await fetch(`https://live.dodopayments.com/customers/${encodeURIComponent(user.customerId)}/customer-portal/session`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.DODOPAYMENTS_API_KEY}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15_000), redirect: 'error',
    });
    if (!response.ok) {
      await response.body?.cancel();
      return NextResponse.json({ success: false, message: `DodoPayments error: ${response.status}` }, { status: response.status });
    }
    const data = await response.json();
    if (typeof data.link !== 'string' || data.link.length > 4096) throw new Error('Invalid portal response');
    const link = new URL(data.link);
    if (link.protocol !== 'https:' || link.username || link.password) throw new Error('Invalid portal link');
    return NextResponse.json({ success: true, link: data.link }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Could not create billing portal session:', error instanceof Error ? error.name : 'Unknown error');
    return NextResponse.json({ success: false, message: 'Could not open the billing portal. Please try again.' }, { status: 500 });
  }
}
