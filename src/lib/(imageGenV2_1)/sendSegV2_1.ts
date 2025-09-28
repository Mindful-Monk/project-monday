import axios from "axios";

async function sendSegV2_1({ data }: any,reply: any) {

    const inputImg = data.faceImage
    const aspectRatio = data.aspectRatio


    function sanitizePrompt(prompt:any) {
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
            reply + " Image should be ultra-realistic 8k, ultra-detailed, crisp, and vivid. No pixelation, hyperreal clarity."
        ),
        "max_images": 1,
        "aspect_ratio": aspectRatio,
        "sequential_image_generation": "disabled"
    };

    const api_key = process.env.SEGMIND_API_KEY;
    const url = "https://api.segmind.com/v1/seedream-4";

    try {

        const response = await axios.post(url, payload, { responseType: 'arraybuffer', headers: { 'x-api-key': api_key } });
        const buffer = response.data;

        // console.log("This is  response: ", response)
        return buffer;


    } catch (error) {
        console.error("Error generating or uploading image or some error in sendSeg code:", error);
        throw error;
    }
}

export default sendSegV2_1;