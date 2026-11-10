import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import dbConnect from '@/dbConnect/dbConnect';
import User from '@/models/user.model';
import Job from '@/models/job.model';
import { assertRequestOrigin } from '@/lib/requestOrigin';
import { RequestBodyError } from '@/lib/requestBody';

const json = (body: unknown, status = 200) => NextResponse.json(body, {
    status, headers: { 'Cache-Control': 'private, no-store' },
});

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) return json({ message: 'Unauthorized' }, 401);
        await dbConnect();
        const user = await User.findById(session.user.id).select('imageGenerationAnnouncementSeenAt').lean<{ imageGenerationAnnouncementSeenAt?: Date } | null>();
        if (!user) return json({ message: 'User not found' }, 404);
        if (user.imageGenerationAnnouncementSeenAt) return json({ seen: true, busy: false });
        const busy = Boolean(await Job.exists({ userId: session.user.id, status: { $in: ['queued', 'processing'] } }));
        return json({ seen: false, busy });
    } catch {
        return json({ message: 'Could not load announcement.' }, 500);
    }
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) return json({ message: 'Unauthorized' }, 401);
        assertRequestOrigin(request);
        await dbConnect();
        // The account comes from the session; no supplied user ID or preference is accepted.
        const result = await User.updateOne({ _id: session.user.id }, {
            $set: { imageGenerationAnnouncementSeenAt: new Date() },
        });
        if (!result.matchedCount) return json({ message: 'User not found' }, 404);
        return json({ seen: true });
    } catch (error) {
        if (error instanceof RequestBodyError) return json({ message: error.message }, error.status);
        return json({ message: 'Could not save announcement.' }, 500);
    }
}
