import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import axios from "axios";
import { getServerSession } from "next-auth";

async function sendSeg({reply, aspectRatio }:any) {

  const session = await getServerSession(authOptions)
  
      if (!session) {
          return
      }

  let resolution;
  if (aspectRatio === "16:9") resolution = "1312x736";
  else if (aspectRatio === "9:16") resolution = "736x1312";
  else if (aspectRatio === "1:1") resolution = "1024x1024";
  else throw new Error("Invalid aspect ratio");

  const data = {
    "prompt": reply,
    "resolution": resolution,
    "rendering_speed": "QUALITY", //Need to change this-------------------------------------------
    "magic_prompt": "AUTO",
    "negative_prompt": "",
    "style_codes": [],
    "style_type": "REALISTIC"
  };

  const api_key = process.env.SEGMIND_API_KEY;
  const url = "https://api.segmind.com/v1/ideogram-3";

  try {

    const response = await axios.post(url, data, { responseType: 'arraybuffer', headers: { 'x-api-key': api_key } });
    const buffer = response.data;

    return buffer;
   

  } catch (error) {
    console.error("sendSeg error:", error);
    throw error;
  }
}

export default sendSeg;