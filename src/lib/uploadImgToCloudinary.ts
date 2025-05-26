import axios from "axios";
import FormData from "form-data";

async function uploadImgToCloudinary({generatedImg}:any) {
    
  const formData = new FormData();
  formData.append("file", generatedImg, { filename: "generated-image.jpg" });
  formData.append("upload_preset", process.env.UPLOAD_PRESET);

  const res = await axios.post(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_NAME}/image/upload`,
    formData,
    {
      headers: formData.getHeaders(),
    }
  );

  return res.data.secure_url;

}

export default uploadImgToCloudinary