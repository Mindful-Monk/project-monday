import { NextRequest } from 'next/server';
import { projectUser, projectJson } from '@/lib/projectRoute';
import { hideUpload } from '@/lib/uploadService';
import { uploadRouteError } from '@/lib/uploadRoute';
export async function DELETE(request: NextRequest, context: { params: Promise<{ uploadId: string }> }) {
    try { await hideUpload(await projectUser(request, true), (await context.params).uploadId); return projectJson({ success: true }); }
    catch (error) { return uploadRouteError(error); }
}
