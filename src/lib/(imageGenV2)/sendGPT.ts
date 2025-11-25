// import axios from "axios";
// import OpenAI from "openai";
// import fs from "fs";

// async function sendGPT({ data }: any, reply: any) {
//     const openai = new OpenAI();

//     const aspectRatio = data.aspectRatio
//     const quality = "standard"

//     let resolution;
//     if (aspectRatio === "16:9") resolution = "1536x1024";
//     else if (aspectRatio === "9:16") resolution = "1024x1536";
//     else if (aspectRatio === "1:1") resolution = "1024x1024";
//     else throw new Error("Invalid aspect ratio");

//     let imgQuality;
//     if (quality === "standard") imgQuality = "medium";
//     else if (quality === "high") imgQuality = "high";
//     else throw new Error("Invalid quality");

//     // console.log("This is uploadedImageUrl received in generateSeg", uploadedImageUrl)
//     // console.log("I am going to non-face route--------------")



//     function sanitizePrompt(prompt: any) {
//         return prompt
//             .replace(/[“”]/g, '"') // Replace curly double quotes with straight
//             .replace(/[‘’]/g, "'") // Replace curly single quotes with straight
//             .replace(/\u00A0/g, ' ') // Replace non-breaking spaces
//             .normalize('NFKC');     // Normalize unicode to plain ASCII where possible
//     }

//     const payload = {
//         "prompt": sanitizePrompt(
//             reply + " Image should be ultra-realistic 8k, ultra-detailed, crisp, and vivid. No pixelation, hyperreal clarity."
//         ),
//         "size": resolution || "1536x1024",
//         "quality": "medium",
//         "background": "opaque",
//         "output_compression": 100,
//         "output_format": "jpeg",
//         "moderation": "low"
//     };

//     try {

//         // console.log('Mobile Payload:', JSON.stringify(payload));
//         // console.log("Prompt on mobile:", payload.prompt);

//         const result = await openai.responses.create({
//             model: "gpt-5.1",
//             // prompt: sanitizePrompt(
//             //     reply + " Image should be ultra-realistic 8k, ultra-detailed, crisp, and vivid. No pixelation, hyperreal clarity."
//             // ),
//             input: "a cat",
//             tools: [{ type: "image_generation" }],
//         });

//         console.log(result)

//         const imageData = result.output
//             .filter((output) => output.type === "image_generation_call")
//             .map((output) => output.result);

//         let buffer
//         if (imageData.length > 0) {
//             const imageBase64 = imageData[0];
//             const fs = await import("fs");
//             buffer = Buffer.from(imageBase64!, "base64");
//         }





//         // // const response = await axios.post(url, payload, { responseType: 'arraybuffer', headers: { 'x-api-key': api_key } });
//         // const buffer = response.data;

//         console.log("This is buffer image response: ", buffer)
//         return buffer;


//     } catch (error: any) {
//         console.error("Error generating or uploading image or some error in sendSeg code:", error.response?.data || error.message);
//         throw error;
//     }
// }

// export default sendGPT;