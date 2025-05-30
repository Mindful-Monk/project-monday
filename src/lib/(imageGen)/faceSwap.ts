import axios from "axios";

// Renamed for clarity and type safety
function bufferImageToBase64(buffer: Buffer): string {
    if (!Buffer.isBuffer(buffer)) {
        console.error("bufferImageToBase64: Provided input is not a Buffer.", buffer);
        throw new Error("Input for bufferImageToBase64 must be a Buffer.");
    }
    return buffer.toString('base64');
}

// Added type definitions for better clarity and debugging
interface FaceSwapParams {
    bufferImage: Buffer; // Expects a Node.js Buffer
    faceImage: string;   // Expects a base64 string or URL
}

async function faceSwap({ bufferImage, faceImage }: FaceSwapParams): Promise<any> {
    const api_key = process.env.IDEOGRAM_API_KEY;
    const url = "https://api.segmind.com/v1/faceswap-v4";

    if (!api_key) {
        throw new Error("IDEOGRAM_API_KEY is not defined in environment variables.");
    }

    let targetImageBase64: string;
    try {
        targetImageBase64 = bufferImageToBase64(bufferImage);
    } catch (error) {
        console.error("Error converting buffer image to base64:", error);
        throw new Error("Failed to convert target image to base64.");
    }

    // --- CRITICAL: Ensure faceImage is properly formatted for the API ---
    // If faceImage is coming from the client, it might have a "data:image/jpeg;base64," prefix.
    // The Segmind API might expect just the raw base64 string.
    const cleanFaceImage = faceImage.startsWith('data:') ? faceImage.split(',')[1] : faceImage;
    // Similarly, ensure targetImageBase64 (from bufferImage) does NOT have this prefix.
    // buffer.toString('base64') usually doesn't add it, so this might be fine.

    const data = {
        "source_image": cleanFaceImage, // Use the cleaned face image
        "target_image": targetImageBase64,
        "model_type": "speed",
        "swap_type": "head",
        "style_type": "normal",
        "image_format": "jpeg",
        "image_quality": 90,
        "base64": false
    };

    try {
        // Add content type header for JSON requests, it's good practice
        const response = await axios.post(url, data, {
            responseType: 'arraybuffer', 
            headers: {
                'x-api-key': api_key,
                'Content-Type': 'application/json' // Add this header!
            }
        });
        // console.log("Segmind API success response:", response.data);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            // This is the crucial line to get more detail!
            console.error('Error from Segmind API:', error.response?.data);
            console.error('Error message:', error.message); // Axios message
            console.error('Request config:', error.config); // Request details

            // Re-throw a more specific error
            throw new Error(`Segmind API failed with status ${error.response?.status}: ${JSON.stringify(error.response?.data || error.message)}`);
        } else {
            console.error('An unexpected error occurred during face swap:', error);
            throw new Error("An unexpected error occurred during face swap.");
        }
    }
}

export default faceSwap;