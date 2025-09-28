import axios from "axios";
import convertBufferToPublicUrl from "../convertBufferToPublicUrl";

async function generateSeg({ data }: any) {

    const inputImg = data.faceImage
    // const aspectRatio = data.aspectRatio
    // const quality  = data.quality

    // let resolution;
    // if (aspectRatio === "16:9") resolution = "1536x1024";
    // else if (aspectRatio === "9:16") resolution = "1024x1536";
    // else if (aspectRatio === "1:1") resolution = "1024x1024";
    // else throw new Error("Invalid aspect ratio");

    // let imgQuality;
    // if(quality === "standard") imgQuality = "medium";
    // else if (quality === "high") imgQuality = "high";
    // else throw new Error("Invalid quality");



    // console.log("This is data.faceImage in api: ", inputImg)

    const convertBase64ToBuffer = (base64: string): Buffer => {
        const base64Data = base64.split(',')[1];
        return Buffer.from(base64Data, 'base64');
    };

    const bufferImg = convertBase64ToBuffer(inputImg);

    const uploadedImageUrl = await convertBufferToPublicUrl({ bufferImg })

    // console.log("This is uploadedImageUrl received in generateSeg", uploadedImageUrl)

    const prompt = "You are an expert in thumbnail design for YouTube. Enhance this thumbnail to make it viral and eye-catching using popular styles, colors, and fonts. Follow these rules: 1. Don't add text if none exists in the original. 2. Make everything highly detailed. 3. If people are present, ensure faces and expressions are extremely detailed."


    const payload = {
        "size": "4K",
        "width": 4096,
        "height": 4096,
        "prompt": prompt,
        "max_images": 1,
        "image_input": [
            uploadedImageUrl
        ],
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

export default generateSeg;