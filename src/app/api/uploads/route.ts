import { NextRequest } from 'next/server';
import { projectUser, projectJson } from '@/lib/projectRoute';
import { listUploads, saveUpload } from '@/lib/uploadService';
import { readUploadFile, uploadRouteError } from '@/lib/uploadRoute';
export async function GET(request: NextRequest) {
    try { const user = await projectUser(request); return projectJson(await listUploads(user, request.nextUrl.searchParams.get('cursor'), request.nextUrl.searchParams.get('q') || '')); }
    catch (error) { return uploadRouteError(error); }
}
export async function POST(request: NextRequest) {
    try { const user = await projectUser(request, true); return projectJson(await saveUpload(user, await readUploadFile(request)), 201); }
    catch (error) { return uploadRouteError(error); }
}
