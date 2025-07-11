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

    // console.log("This is faceImage in swap api: ", faceImage?.substring(0, 30) || "No Image Data")

    const session = await getServerSession(authOptions)

    if (!session) {
        return
    }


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


    const cleanFaceImage = faceImage.startsWith('data:') ? faceImage.split(',')[1] : faceImage;

    // const isValidBase64 = (str:any) => {
    //     if (typeof str !== 'string') return false;
    //     // Ensure it has the base64 prefix
    //     if (!str.startsWith("data:image/")) return false;
    //     // Basic length check
    //     if (str.length < 22) return false;
    //     return true;
    // };
    
    // if (!isValidBase64(cleanFaceImage)) {
    //     throw new Error("Face image is not valid base64.");
    // }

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
        const response = await axios.post(url, data, {
            responseType: 'arraybuffer',
            headers: {
                'x-api-key': api_key,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(
                `Segmind API error: ${error.response?.status ? 'Status ' + error.response.status : error.message}`
            );
        } else {
            throw new Error("Unexpected error during face swap operation.");
        }
    }
}

export default faceSwap;