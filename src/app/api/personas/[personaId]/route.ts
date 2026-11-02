import { NextRequest } from 'next/server';
import { projectUser, projectJson, readProjectBody } from '@/lib/projectRoute';
import { savePersona, deletePersona } from '@/lib/uploadService';
import { uploadRouteError } from '@/lib/uploadRoute';
export async function PATCH(request: NextRequest, context: { params: Promise<{ personaId: string }> }) {
    try { const user = await projectUser(request, true); return projectJson(await savePersona(user, JSON.parse(new TextDecoder().decode(await readProjectBody(request, 4096))), (await context.params).personaId)); }
    catch (error) { return uploadRouteError(error); }
}
export async function DELETE(request: NextRequest, context: { params: Promise<{ personaId: string }> }) {
    try { await deletePersona(await projectUser(request, true), (await context.params).personaId); return projectJson({ success: true }); }
    catch (error) { return uploadRouteError(error); }
}
