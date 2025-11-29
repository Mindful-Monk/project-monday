import axios from "axios";

interface UploadParams {
  bufferImg: Buffer;
  aspectRatio: any;
  quality: any
}

async function reframeSeg({ bufferImg, aspectRatio, quality }: UploadParams) {

  let resolution;
  if (aspectRatio === "16:9") resolution = "1312x736";
  else if (aspectRatio === "9:16") resolution = "736x1312";
  else if (aspectRatio === "1:1") resolution = "1024x1024";
  else throw new Error("Invalid aspect ratio");

  let imgQuality;
  if (quality === "standard") imgQuality = "TURBO";
  else if (quality === "high") imgQuality = "QUALITY";
  else throw new Error("Invalid quality");



  const base64String = bufferImg.toString('base64');

  const payload = {
    image: base64String,
    resolution: resolution,
    rendering_speed: imgQuality,
  };

  const api_key = process.env.SEGMIND_API_KEY;
  const url = "https://api.segmind.com/v1/ideogram-3-reframe";

  try {
    const response = await axios.post(url, payload, {
      responseType: 'arraybuffer',
      headers: { 'x-api-key': api_key },
    });

    const buffer = response.data;
    // console.log("This is buffer image response: ", buffer);

    return buffer;

  } catch (error: any) {
    console.error("Error generating or uploading image:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data?.toString());
    }
    throw error;
  }
}

export default reframeSeg;
