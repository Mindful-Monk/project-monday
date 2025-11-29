import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import axios from "axios";
import { getServerSession } from "next-auth";

function bufferImageToBase64(buffer: Buffer): string {
    if (!Buffer.isBuffer(buffer)) {
        console.error("bufferImageToBase64: Provided input is not a Buffer.", buffer);
        throw new Error("Input for bufferImageToBase64 must be a Buffer.");
    }
    return buffer.toString('base64');
}

interface FaceSwapParams {
    bufferImage: Buffer;
    faceImage: string;
}

async function faceSwap({ bufferImage, faceImage }: FaceSwapParams): Promise<any> {

    console.log("faceSwap called with faceImage:", faceImage?.substring(0, 50) + '...');

    if (!Buffer.isBuffer(bufferImage) || bufferImage.length > 5 * 1024 * 1024) {
        throw new Error("Input image must be a Buffer under 5MB.");
    }


    const api_key = process.env.SEGMIND_API_KEY;
    const url = "https://api.segmind.com/v1/faceswap-v4";

    if (!api_key) {
        throw new Error("API is not defined in environment variables.");
    }

    let targetImageBase64: string;
    try {
        targetImageBase64 = bufferImageToBase64(bufferImage);
    } catch (error) {
        console.error("Error converting buffer image to base64:");
        throw new Error("Failed to convert target image to base64.");
    }

    // Convert face image URL to base64
    let cleanFaceImage: string;
    try {
        if (faceImage.startsWith('http://') || faceImage.startsWith('https://')) {
            // Fetch image from URL and convert to base64
            console.log('Fetching face image from URL:', faceImage.substring(0, 50) + '...');
            const imageResponse = await axios.get(faceImage, { responseType: 'arraybuffer' });
            const imageBuffer = Buffer.from(imageResponse.data);
            cleanFaceImage = imageBuffer.toString('base64');
        } else {
            // Already base64, just clean it
            cleanFaceImage = faceImage.startsWith('data:') ? faceImage.split(',')[1] : faceImage;
        }
    } catch (error) {
        console.error("Error converting face image to base64:", error);
        throw new Error("Failed to fetch or convert face image to base64.");
    }

    const data = {
        "source_image": cleanFaceImage,
        "target_image": targetImageBase64,
        "source_face_index": 0,
        "target_face_index": 0,
        "detection_face_order": "left_to_right",
        "model_type": "speed",
        "swap_type": "head",
        "style_type": "style",
        "image_format": "jpeg",
        "image_quality": 99,
        "hardware": "cost",
        "base64": false
    };

    try {
        console.log('Calling Segmind face swap API...');
        const response = await axios.post(url, data, {
            responseType: 'arraybuffer',
            headers: {
                'x-api-key': api_key,
                'Content-Type': 'application/json'
            }
        });

        console.log('Face swap successful, buffer size:', response.data?.length || 0);

        if (!response.data || response.data.length === 0) {
            throw new Error('Face swap API returned empty response');
        }

        return response.data;
    } catch (error: any) {
        console.error('Face swap error:', error);
        if (axios.isAxiosError(error)) {
            console.error('Face swap API error status:', error.response?.status);
            console.error('Face swap API error data:', error.response?.data?.toString());
            throw new Error(
                `Segmind API error: ${error.response?.status ? 'Status ' + error.response.status : error.message}`
            );
        } else {
            throw new Error("Unexpected error during face swap operation.");
        }
    }
}

export default faceSwap;