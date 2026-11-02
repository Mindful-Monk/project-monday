import { NextRequest } from 'next/server';
import { projectUser, projectJson, readProjectBody } from '@/lib/projectRoute';
import { listPersonas, savePersona } from '@/lib/uploadService';
import { uploadRouteError } from '@/lib/uploadRoute';
export async function GET(request: NextRequest) {
    try { return projectJson(await listPersonas(await projectUser(request))); } catch (error) { return uploadRouteError(error); }
}
export async function POST(request: NextRequest) {
    try { const user = await projectUser(request, true); return projectJson(await savePersona(user, JSON.parse(new TextDecoder().decode(await readProjectBody(request, 4096)))), 201); }
    catch (error) { return uploadRouteError(error); }
}
