import { generateGptImage } from '@/lib/imageGeneration/generateGptImage';
export type { GenerateImageInput } from '@/lib/imageGeneration/generateGptImage';

export function sendGptFaceV4(input: unknown, scenePrompt: string): Promise<Buffer> {
    return generateGptImage(input, scenePrompt, 'medium');
}

export default sendGptFaceV4;
