import dbConnect from '@/dbConnect/dbConnect'
import User from '@/models/user.model';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '../auth/[...nextauth]/options';
import { getCreditBalanceUnits } from '@/lib/creditBalance';
import { fromCreditUnits } from '@/lib/credits';

type UserData = Record<string, unknown> & {
  credits?: number; subscriptionCredits?: number; creditUnits?: number; subscriptionCreditUnits?: number;
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions); 
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    await dbConnect();
    const user = await User.findById(userId).lean<UserData | null>();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    const balance = getCreditBalanceUnits(user);
    const { creditUnits: _creditUnits, subscriptionCreditUnits: _subscriptionCreditUnits, ...publicUser } = user;
    return NextResponse.json(
      { success: true, message: "User fetched successfully", data: { ...publicUser, credits: fromCreditUnits(balance.purchased), subscriptionCredits: fromCreditUnits(balance.subscription) } },
      { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (error) {
    console.error('Error fetching user data:', error);
    return NextResponse.json(
      { success: false, message: "Error fetching user data" },
      { status: 500 }
    );
  }
}
