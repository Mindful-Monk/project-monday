import axios from "axios";
import OpenAI from "openai";
import fs from "fs";

async function sendGptFaceV2({ data }: any, reply: any) {
    const openai = new OpenAI();

    const aspectRatio = data.aspectRatio
    const quality = "standard"

    let resolution: "1536x1024" | "1024x1536" | "1024x1024";
    if (aspectRatio === "16:9") resolution = "1536x1024";
    else if (aspectRatio === "9:16") resolution = "1024x1536";
    else if (aspectRatio === "1:1") resolution = "1024x1024";
    else throw new Error("Invalid aspect ratio");

    let imgQuality;
    if (quality === "standard") imgQuality = "medium";
    else if (quality === "high") imgQuality = "high";
    else throw new Error("Invalid quality");

    function sanitizePrompt(prompt: any) {
        return prompt
            .replace(/[“”]/g, '"') // Replace curly double quotes with straight
            .replace(/[‘’]/g, "'") // Replace curly single quotes with straight
            .replace(/\u00A0/g, ' ') // Replace non-breaking spaces
            .normalize('NFKC');     // Normalize unicode to plain ASCII where possible
    }

    const faceImages = data.faceImages || [];
    // console.log("Input faceImages:", faceImages);

    const images = await Promise.all(
        faceImages.map(async (imgUrl: string, index: number) => {
            if (imgUrl.startsWith('http')) {
                // console.log(`Downloading image ${index}: ${imgUrl}`);
                const response = await axios.get(imgUrl, { responseType: 'stream' });
                return await OpenAI.toFile(response.data, `image-${index}.png`, {
                    type: "image/png",
                });
            }
            // console.log(`Skipping invalid image URL at index ${index}: ${imgUrl}`);
            return null;
        })
    );

    const validImages = images.filter(img => img !== null);
    // console.log("Processed validImages count:", validImages.length);

    try {

        // console.log('Mobile Payload:', JSON.stringify(payload));
        // console.log("Prompt on mobile:", payload.prompt);

        const result = await openai.images.edit({
            model: "gpt-image-1",
            prompt: sanitizePrompt(
                reply + " Image should be ultra-realistic 8k, ultra-detailed, crisp, and vivid. No pixelation, hyperreal clarity. Gender should be the same as input image."
            ),
            image: validImages,
            size: resolution || '1536x1024',
            quality: "high",
        });

        const imageBase64 = result.data![0].b64_json;


        const buffer = Buffer.from(imageBase64!, "base64");

        return buffer;


    } catch (error: any) {
        console.error("Error generating or uploading image or some error in sendSeg code:", error.response?.data || error.message);
        throw error;
    }
}

export default sendGptFaceV2;
