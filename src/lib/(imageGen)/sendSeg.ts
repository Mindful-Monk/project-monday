import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import path from "path";
import { tmpdir } from "os";
import { promisify } from "util";
import { v4 as uuidv4 } from "uuid";

const writeFileAsync = promisify(fs.writeFile);
const unlinkAsync = promisify(fs.unlink);

async function sendSeg({reply, aspectRatio }:any) {

  let resolution;
  if (aspectRatio === "16:9") resolution = "1312x736";
  else if (aspectRatio === "9:16") resolution = "736x1312";
  else if (aspectRatio === "1:1") resolution = "1024x1024";
  else throw new Error("Invalid aspect ratio");

  const data = {
    "prompt": reply,
    "resolution": resolution,
    "rendering_speed": "TURBO", //Need to change this-------------------------------------------
    "magic_prompt": "AUTO",
    "negative_prompt": "No people, no animals.",
    "style_codes": [],
    "style_type": "REALISTIC"
  };

  const api_key = process.env.IDEOGRAM_API_KEY;
  const url = "https://api.segmind.com/v1/ideogram-3";

  const tempFilePath = path.join(tmpdir(), `generated-image-${Date.now()}-${uuidv4()}.png`);

  try {

    const response = await axios.post(url, data, { responseType: 'arraybuffer', headers: { 'x-api-key': api_key } });
    const buffer = response.data;

    return buffer;

    // Step 2: Prepare FormData
    const formData = new FormData();
    formData.append("file", buffer, { filename: "generated-image.jpg" }); // Attach binary buffer
    formData.append("upload_preset", process.env.UPLOAD_PRESET); // Add your unsigned preset

    // Step 3: Upload to Cloudinary
    const res = await axios.post(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_NAME}/image/upload`,
      formData,
      {
        headers: formData.getHeaders(), // Set correct headers for FormData
      }
    );

    // Step 4: Return the uploaded image URL
    return res.data.secure_url;

    // const uploadResponse = await axios.post(
    //   `${process.env.NEXT_PUBLIC_API_URL}/api/imgUploadToDatabase`,
    //   formData,
    //   { headers: { ...formData.getHeaders() } }
    // );


    // const { originalImageUrl, compressedImageUrl } = uploadResponse.data;

    // return { originalImageUrl, compressedImageUrl };

  } catch (error) {
    console.error("Error generating or uploading image or some error in sendSeg code:", error);
    throw error;
    // } finally {
    //   if (fs.existsSync(tempFilePath)) {
    //     await unlinkAsync(tempFilePath); // Clean up temp file even in case of errors
    //   }
  }
}

export default sendSeg;