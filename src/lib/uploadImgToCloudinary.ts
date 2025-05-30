// src/lib/uploadImgToCloudinary.ts
import axios from "axios";
import FormData from "form-data";
import { Buffer } from 'buffer'; // Good practice to explicitly import Buffer

interface UploadParams {
  generatedImg: Buffer; // <--- Explicitly type generatedImg as Buffer
}

async function uploadImgToCloudinary({ generatedImg }: UploadParams): Promise<string> {
  const cloudinaryName = process.env.CLOUDINARY_NAME;
  const uploadPreset = process.env.UPLOAD_PRESET;

  if (!cloudinaryName || !uploadPreset) {
    console.error("Cloudinary environment variables missing. Ensure CLOUDINARY_NAME and UPLOAD_PRESET are set.");
    throw new Error("Cloudinary configuration missing.");
  }

  // Validate that generatedImg is indeed a Buffer
  if (!Buffer.isBuffer(generatedImg)) {
      console.error("uploadImgToCloudinary: generatedImg is not a Buffer. Received type:", typeof generatedImg, generatedImg);
      throw new Error("Invalid image data received for Cloudinary upload. Expected a Buffer.");
  }

  const formData = new FormData();

  // Append the Buffer directly.
  // Cloudinary's upload API can accept a Buffer.
  // You need to provide a filename and content type hint.
  // Based on your `sendSeg` output (PNG magic bytes `89 50 4e 47`),
  // and assuming `faceSwap` doesn't change the format, it's likely a PNG.
  // If `faceSwap`'s `image_format` is "jpeg", then it's a JPEG.
  // Let's assume JPEG for now, but be ready to change to PNG if it fails.
  formData.append("file", generatedImg, {
    filename: "generated-image.jpeg", // Use .jpeg or .png based on actual image type
    contentType: "image/jpeg" // Use 'image/jpeg' or 'image/png'
  });
  formData.append("upload_preset", uploadPreset);

  try {
    console.log("uploadImgToCloudinary: Uploading to Cloudinary. Cloud Name:", cloudinaryName, "Preset:", uploadPreset);
    console.log("uploadImgToCloudinary: Buffer size for upload:", generatedImg.length);

    const res = await axios.post(
      `https://api.cloudinary.com/v1_1/${cloudinaryName}/image/upload`,
      formData,
      {
        headers: {
          ...formData.getHeaders(), // ESSENTIAL for form-data to set multipart/form-data header
        },
        timeout: 60000 // Add a timeout for external API calls
      }
    );

    console.log("uploadImgToCloudinary: Cloudinary upload successful:", res.data);
    return res.data.secure_url;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      // This is the crucial log for Cloudinary's specific error message
      console.error('uploadImgToCloudinary: Error from Cloudinary API:', error.response?.data);
      console.error('uploadImgToCloudinary: Axios error message:', error.message);
      throw new Error(`Cloudinary upload failed: ${JSON.stringify(error.response?.data || error.message)}`);
    } else {
      console.error('uploadImgToCloudinary: An unexpected error occurred:', error);
      throw error;
    }
  }
}

export default uploadImgToCloudinary;