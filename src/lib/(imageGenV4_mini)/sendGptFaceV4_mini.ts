import { generateGptImage } from '@/lib/imageGeneration/generateGptImage';
export type { GenerateImageInput } from '@/lib/imageGeneration/generateGptImage';

export function sendGptFaceV4_mini(input: unknown, scenePrompt: string): Promise<Buffer> {
    return generateGptImage(input, scenePrompt, 'low');
}

export default sendGptFaceV4_mini;
