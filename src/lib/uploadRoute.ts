import { NextRequest } from 'next/server';
import { projectJson, readProjectBody } from './projectRoute';
import { ProjectError } from './projectService';
export async function readUploadFile(request: NextRequest) {
    const body = await readProjectBody(request, 11 * 1024 * 1024);
    const file = (await new Response(body, { headers: { 'Content-Type': request.headers.get('content-type') || '' } }).formData()).get('image');
    if (!(file instanceof File)) throw new ProjectError('Choose an image to upload.');
    return file;
}
export function uploadRouteError(error: unknown) {
    if (error instanceof ProjectError) return projectJson({ message: error.message }, error.status);
    if (error instanceof SyntaxError || error instanceof TypeError) return projectJson({ message: 'Invalid upload request.' }, 400);
    console.error('Upload library request failed', error instanceof Error ? error.name : 'Unknown error');
    return projectJson({ message: 'Could not load or save your uploads. Please try again.' }, 500);
}
