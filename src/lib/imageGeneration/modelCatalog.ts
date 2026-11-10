import 'server-only';
import { IMAGE_MODELS, getImageModel, type ImageModelCatalog } from '@/lib/imageModels';

/** Manual allowlist: no OpenRouter discovery requests or automatic additions. */
export async function getImageCatalog(): Promise<ImageModelCatalog> {
    return { models: IMAGE_MODELS };
}

export async function currentImageModel(id: string) {
    return getImageModel(id);
}
