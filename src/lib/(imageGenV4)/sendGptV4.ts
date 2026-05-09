import OpenAI from "openai";

async function sendGptV4({ data }: any, reply: any) {
    const openai = new OpenAI();

    const aspectRatio = data.aspectRatio
    const quality = "standard"

    let resolution: "1280x720" | "1024x1536" | "1024x1024";
    if (aspectRatio === "16:9") resolution = "1280x720";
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

    try {

        // console.log('Mobile Payload:', JSON.stringify(payload));
        // console.log("Prompt on mobile:", payload.prompt);

        const STYLE_SYSTEM_PROMPT = `Ultra-realistic, cinematic quality, 8K resolution, sharp focus, dramatic cinematic lighting, high saturation, vivid colors, cinematic color grading, clean uncluttered composition, single clear focal point, depth of field, photorealistic textures, professional photography standard, no watermarks, no artifacts. Use the font styles as it suit bests for the thumbnail and also use text styles that makes the thumbnail more catchy and attractive.`

        const thumbnailPrompt = `You are a professional thumbnail designer. Generate a highly attractive and eye-catching thumbnail for the video about: "${data.videoTitle}". The thumbnail should be inspired from the popular and viral thumbnails. Pay attention to key visual elements (such as colors, composition, text placement, and design hierarchy).`


        let final_prompt = thumbnailPrompt + "\n\n" + reply + "\n\n" + STYLE_SYSTEM_PROMPT.trim()

        // console.log("final_prompt", final_prompt);

        // console.log("Final prompt: ", final_prompt)


        const result = await openai.images.generate({
            model: "gpt-image-2",
            prompt: sanitizePrompt(
                final_prompt
            ),
            size: resolution as any,
            quality: "medium",
            moderation: "low"
        });

        const imageBase64 = result.data![0].b64_json;

        const buffer = Buffer.from(imageBase64!, "base64");

        return buffer;

    } catch (error: any) {
        console.error("Error generating or uploading image or some error in sendSeg code:", error.response?.data || error.message);
        throw error;
    }
}

export default sendGptV4;
