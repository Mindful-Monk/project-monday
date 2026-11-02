import { NextRequest } from 'next/server';
import { projectUser, projectJson } from '@/lib/projectRoute';
import { syncPreviousUploads } from '@/lib/uploadService';
import { uploadRouteError } from '@/lib/uploadRoute';
export async function POST(request: NextRequest) {
    try { return projectJson(await syncPreviousUploads(await projectUser(request, true))); }
    catch (error) { return uploadRouteError(error); }
}
