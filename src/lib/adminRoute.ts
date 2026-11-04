import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import { z } from 'zod';
import { readJsonBody, RequestBodyError } from './requestBody';
import { assertRequestOrigin } from './requestOrigin';

export const imageIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export async function readAdminRequest<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !session.user.isSuperUser) throw new RequestBodyError('Forbidden – Not a superuser', 403);
    assertRequestOrigin(request);
    const result = schema.safeParse(await readJsonBody(request, 8192));
    if (!result.success) throw new RequestBodyError('Invalid request data');
    return result.data;
}

export function adminRouteError(error: unknown) {
    if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
    console.error('Admin mutation failed:', error instanceof Error ? error.name : 'Unknown error');
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
}
