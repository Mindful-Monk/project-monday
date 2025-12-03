import axios from "axios";
import convertBufferToPublicUrl from "../convertBufferToPublicUrl";

async function sendSegFaceImgV2_Fast({ data }: any, reply: any) {

    const uploadedImageUrls = data.faceImages || []
    const aspectRatio = data.aspectRatio
    // console.log("This is uploadedImageUrls -----", uploadedImageUrls)



    function sanitizePrompt(prompt: any) {
        return prompt
            .replace(/[“”]/g, '"') // Replace curly double quotes with straight
            .replace(/[‘’]/g, "'") // Replace curly single quotes with straight
            .replace(/\u00A0/g, ' ') // Replace non-breaking spaces
            .normalize('NFKC');     // Normalize unicode to plain ASCII where possible
    }


    const payload = {
        "size": "4K",
        "width": 4096,
        "height": 4096,
        "prompt": sanitizePrompt(
            reply
        ),
        "max_images": 1,
        "image_input": uploadedImageUrls,
        "aspect_ratio": aspectRatio,
        "sequential_image_generation": "disabled"
    };

    const api_key = process.env.SEGMIND_API_KEY;
    const url = "https://api.segmind.com/v1/seedream-4";

    try {
        // console.log('Sending payload to Segmind:', JSON.stringify({
        //     ...payload,
        //     image_input: payload.image_input.map((url: string) => url?.substring(0, 100) + '...') // Log truncated URLs
        // }, null, 2));

        const response = await axios.post(url, payload, { responseType: 'arraybuffer', headers: { 'x-api-key': api_key } });
        const buffer = response.data;

        // console.log("This is  response: ", response)
        return buffer;


    } catch (error: any) {
        console.error("Error generating or uploading image or some error in sendSeg code:", error);
        if (error.response) {
            console.error("Error response status:", error.response.status);
            console.error("Error response data:", error.response.data?.toString());
            console.error("Error response headers:", error.response.headers);
        }
        throw error;
    }
}

export default sendSegFaceImgV2_Fast;