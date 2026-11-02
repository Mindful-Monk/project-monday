import dbConnect from '@/dbConnect/dbConnect';
import { UploadAsset, Persona, UploadLibraryState } from '@/models/uploadAsset.model';
import { ThumbnailProject, ProjectEntry } from '@/models/thumbnailProject.model';
import Style from '@/models/style.model';
import { createHash } from 'crypto';
import sharp from 'sharp';
import { ProjectError } from './projectService';
import { UPLOAD_TYPES, UPLOAD_MAX_BYTES, uploadIdSchema, personaSchema, trustedUploadUrl } from './uploadValidation';
import { storeUpload, removeUploadObjects } from './uploadStorage';

const id = (value: unknown) => { const checked = uploadIdSchema.safeParse(value); if (!checked.success) throw new ProjectError('Not found.', 404); return checked.data; };
export const uploadView = (asset: any) => ({ id: String(asset._id), url: asset.url, thumbnailUrl: asset.thumbnailUrl, name: asset.name, mimeType: asset.mimeType, size: asset.size || 0, width: asset.width, height: asset.height, createdAt: asset.createdAt });
export async function saveUpload(userId: string, file: File) {
    if (!UPLOAD_TYPES.includes(file.type) || !file.size || file.size > UPLOAD_MAX_BYTES) throw new ProjectError('Choose a JPG, PNG or WebP image up to 10 MB.');
    await dbConnect();
    const buffer = Buffer.from(await file.arrayBuffer());
    let image: Buffer, preview: Buffer, width: number | undefined, height: number | undefined, png: boolean;
    try {
        const metadata = await sharp(buffer, { limitInputPixels: 40_000_000, animated: false }).metadata();
        if (!['jpeg', 'png', 'webp'].includes(metadata.format || '')) throw new Error('Unsupported image');
        png = Boolean(metadata.hasAlpha);
        const clean = sharp(buffer, { limitInputPixels: 40_000_000 }).rotate();
        image = await (png ? clean.png() : clean.jpeg({ quality: 95 })).toBuffer();
        if (image.length > UPLOAD_MAX_BYTES) throw new Error('Image is too large');
        const details = await sharp(image).metadata(); width = details.width; height = details.height;
        preview = await sharp(image).resize({ width: 320, height: 240, fit: 'inside', withoutEnlargement: true }).webp({ quality: 75 }).toBuffer();
    } catch { throw new ProjectError('This image could not be read. Choose a smaller, valid JPG, PNG or WebP image.'); }
    const fingerprint = createHash('sha256').update(image).digest('hex');
    const existing = await UploadAsset.findOne({ userId, fingerprint });
    if (existing) { if (existing.hidden) { existing.hidden = false; await existing.save(); } return uploadView(existing); }
    const stored = await storeUpload(userId, image, preview, png);
    const name = file.name.replace(/[\x00-\x1f\x7f]/g, '').slice(0, 180) || 'Uploaded image';
    try { return uploadView(await UploadAsset.create({ userId, fingerprint, ...stored, name, size: image.length, width, height, mimeType: png ? 'image/png' : 'image/jpeg' })); }
    catch (error: any) {
        await removeUploadObjects([stored.url, stored.thumbnailUrl].map(url => new URL(url).pathname.slice(1))).catch(() => {});
        if (error?.code === 11000) { const duplicate = await UploadAsset.findOne({ userId, fingerprint }); if (duplicate) return uploadView(duplicate); }
        throw error;
    }
}
export async function listUploads(userId: string, cursor: string | null, search: string) {
    await dbConnect();
    const query: any = { userId, hidden: false };
    if (cursor) query._id = { $lt: id(cursor) };
    const text = search.trim().slice(0, 80);
    if (text) query.name = { $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    const assets = await UploadAsset.find(query).sort({ _id: -1 }).limit(37).lean();
    return { images: assets.slice(0, 36).map(uploadView), nextCursor: assets.length > 36 ? String(assets[35]._id) : null };
}
export async function hideUpload(userId: string, uploadId: string) {
    await dbConnect(); id(uploadId);
    if (await Persona.exists({ userId, uploadIds: uploadId })) throw new ProjectError('This photo belongs to a persona. Update or remove that persona first.', 409);
    const changed = await UploadAsset.findOneAndUpdate({ _id: uploadId, userId }, { $set: { hidden: true } });
    if (!changed) throw new ProjectError('Image not found.', 404);
}
function personaViewFrom(persona: any, assets: any[]) {
    return { id: String(persona._id), name: persona.name, images: persona.uploadIds.map((imageId: unknown) => assets.find(asset => String(asset._id) === String(imageId))).filter(Boolean).map(uploadView) };
}
export async function listPersonas(userId: string) {
    await dbConnect();
    const personas = await Persona.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
    const assets = await UploadAsset.find({ userId, _id: { $in: personas.flatMap(persona => persona.uploadIds) } }).lean();
    return { personas: personas.map(persona => personaViewFrom(persona, assets)) };
}
export async function savePersona(userId: string, body: unknown, personaId?: string) {
    const checked = personaSchema.safeParse(body);
    if (!checked.success) throw new ProjectError(checked.error.issues[0]?.message || 'Check this persona.');
    await dbConnect();
    const assets = await UploadAsset.find({ userId, hidden: false, _id: { $in: checked.data.uploadIds } }).lean();
    if (assets.length !== checked.data.uploadIds.length) throw new ProjectError('Choose photos from your own uploads.', 403);
    if (!personaId && await Persona.countDocuments({ userId }) >= 50) throw new ProjectError('You can save up to 50 personas. Remove one to create another.');
    const persona = personaId ? await Persona.findOneAndUpdate({ _id: id(personaId), userId }, { $set: checked.data }, { new: true, runValidators: true }) : await Persona.create({ ...checked.data, userId });
    if (!persona) throw new ProjectError('Persona not found.', 404);
    return personaViewFrom(persona, assets);
}
export async function deletePersona(userId: string, personaId: string) {
    await dbConnect();
    if (!await Persona.findOneAndDelete({ _id: id(personaId), userId })) throw new ProjectError('Persona not found.', 404);
}
/** Recover only URLs already present in this account's saved projects or own styles. Never accept URLs from a client. */
export async function syncPreviousUploads(userId: string) {
    await dbConnect();
    const progress = await UploadLibraryState.findOneAndUpdate({ userId }, { $setOnInsert: { source: 'projects', cursor: null } }, { upsert: true, new: true });
    const source = progress.source, cursor = progress.cursor;
    if (!source) return { nextCursor: null, nextSource: null, changed: false };
    if (!['projects', 'entries', 'styles'].includes(source)) throw new ProjectError('Invalid upload recovery request.');
    const page = cursor ? { _id: { $lt: id(cursor) } } : {};
    const model: any = source === 'projects' ? ThumbnailProject : source === 'entries' ? ProjectEntry : Style;
    const records = await model.find({ [source === 'styles' ? 'creatorId' : 'userId']: userId, ...page }).select(source === 'projects' ? 'draft' : source === 'entries' ? 'generationDraft' : 'allImages').sort({ _id: -1 }).limit(50).lean();
    const urls = new Set<string>();
    for (const record of records) {
        const generate = source === 'projects' ? record.draft?.generate : record.generationDraft;
        for (const url of [...(generate?.faceImages || []), ...(generate?.referenceImages || []), ...(record.draft?.edit?.images || []), ...(record.allImages || [])]) if (trustedUploadUrl(url)) urls.add(url);
    }
    const existing = new Set((await UploadAsset.find({ userId, url: { $in: [...urls] } }).select('url').lean()).map(asset => asset.url));
    const operations = [...urls].filter(url => !existing.has(url)).map(url => ({ updateOne: { filter: { userId, fingerprint: createHash('sha256').update(`legacy:${url}`).digest('hex') }, update: { $setOnInsert: { userId, url, thumbnailUrl: url, name: 'Previous upload', hidden: false } }, upsert: true } }));
    if (operations.length) { try { await UploadAsset.bulkWrite(operations, { ordered: false }); } catch (error: any) { if (error?.code !== 11000) throw error; } }
    const nextCursor = records.length === 50 ? String(records.at(-1)!._id) : null, nextSource = records.length === 50 ? source : source === 'projects' ? 'entries' : source === 'entries' ? 'styles' : null;
    await UploadLibraryState.updateOne({ userId, source, cursor }, { $set: { cursor: nextCursor, source: nextSource } });
    return { nextCursor, nextSource, changed: operations.length > 0 };
}
export async function ownedUploadUrls(userId: string, urls: string[], maxBytes = UPLOAD_MAX_BYTES) {
    if (!urls.length) return;
    await dbConnect();
    if (urls.some(url => !trustedUploadUrl(url))) throw new ProjectError('Choose images from your own uploads.', 403);
    const assets = await UploadAsset.find({ userId, url: { $in: urls } }).lean();
    if (urls.some(url => !assets.some(asset => asset.url === url))) throw new ProjectError('Choose valid images from your own uploads.', 403);
    for (const asset of assets) {
        if (!asset.size) {
            // Older projects did not store byte counts. Check their owned CDN object once,
            // with the same redirect, byte and decoded-pixel bounds as image uploads.
            const response = await fetch(asset.url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
            if (!response.ok) throw new ProjectError('This saved image is unavailable. Upload it again.');
            if (Number(response.headers.get('content-length')) > maxBytes) throw new ProjectError('This image exceeds the upload size limit.', 413);
            const reader = response.body?.getReader(); if (!reader) throw new ProjectError('This saved image is empty.');
            const parts: Uint8Array[] = []; let size = 0;
            try { while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > maxBytes) { await reader.cancel(); throw new ProjectError('This image exceeds the upload size limit.', 413); } parts.push(value); } } finally { reader.releaseLock(); }
            try {
                const metadata = await sharp(Buffer.concat(parts), { limitInputPixels: 40_000_000 }).metadata();
                if (!['png', 'jpeg', 'webp'].includes(metadata.format || '')) throw new Error('Invalid image');
                asset.size = size;
                await UploadAsset.updateOne({ _id: asset._id, userId }, { $set: { size, width: metadata.width, height: metadata.height, mimeType: `image/${metadata.format}` } });
            } catch { throw new ProjectError('This saved image could not be read. Upload it again.'); }
        }
        if (asset.size > maxBytes) throw new ProjectError('This image exceeds the upload size limit.', 413);
    }
}
export async function deleteAccountUploads(userId: string) {
    await dbConnect();
    const assets = await UploadAsset.find({ userId }).select('url thumbnailUrl').lean();
    const keys = new Set<string>();
    for (const asset of assets) for (const url of [asset.url, asset.thumbnailUrl]) if (trustedUploadUrl(url) && new URL(url).pathname.startsWith(`/uploads/${userId}/`)) keys.add(new URL(url).pathname.slice(1));
    await removeUploadObjects([...keys]);
    await Promise.all([UploadAsset.deleteMany({ userId }), Persona.deleteMany({ userId }), UploadLibraryState.deleteMany({ userId })]);
}
