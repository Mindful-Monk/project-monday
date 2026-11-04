import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '@/app/api/auth/[...nextauth]/options';
import { ProjectError } from './projectService';
import { readRequestBody, RequestBodyError } from './requestBody';

export async function projectUser(request: NextRequest, mutate = false) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) throw new ProjectError('Unauthorized', 401);
    if (mutate && request.headers.get('origin') !== process.env.NEXT_PUBLIC_API_URL) throw new ProjectError('Forbidden', 403);
    const expectedAccount = request.headers.get('x-upload-account');
    if (expectedAccount && expectedAccount !== session.user.id) throw new ProjectError('Your account changed. Reopen your uploads and try again.', 403);
    return session.user.id;
}
export function projectJson(data: unknown, status = 200) {
    return NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
}
export function projectRouteError(error: unknown) {
    if (error instanceof ProjectError) return projectJson({ message: error.message }, error.status);
    if (error instanceof SyntaxError) return projectJson({ message: 'Invalid request.' }, 400);
    console.error('Project request failed:', error);
    return projectJson({ message: 'Could not save or load this project. Please try again.' }, 500);
}
/** Enforce the actual streamed size, including requests without Content-Length. */
export async function readProjectBody(request: Request, maxBytes: number) {
    try {
        return await readRequestBody(request, maxBytes);
    } catch (error) {
        if (error instanceof RequestBodyError) throw new ProjectError(error.message, error.status);
        throw error;
    }
}
