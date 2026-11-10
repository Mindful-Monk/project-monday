import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import { getImageCatalog } from '@/lib/imageGeneration/modelCatalog';

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ message: 'Sign in again to view image models.' }, { status: 401 });
    return NextResponse.json(await getImageCatalog(), { headers: { 'Cache-Control': 'private, no-store' } });
}
