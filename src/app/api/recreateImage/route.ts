import uploadImgToS3 from "@/lib/uploadImgToS3";
import { GoogleGenAI } from "@google/genai";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;

export async function POST(request: NextRequest) {

  const session = await getServerSession(authOptions)
  const userId = session?.user.id

  if (!session) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
  if (request.headers.get("origin") !== allowedOrigin) {
    return NextResponse.json({ success: false, message: "Unknown request" }, { status: 403 });
  }

  const user = await User.findById(userId);
  if (!user) {
    return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
  }

  // Check if user is already processing a request
  if (user.isProcessing) {
    return NextResponse.json({
      success: false,
      message: "Please wait for your current request to complete before submitting another one"
    }, { status: 429 });
  }

  const DAILY_LIMIT = parseInt(process.env.DAILY_IMAGE_EDIT_LIMIT || "5");

  async function checkUsageLimit(user: any) {
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const lastReset = user.usageLastResetDate
      ? user.usageLastResetDate.toISOString().slice(0, 10)
      : null;

    // Reset daily counter if new day
    if (lastReset !== today) {
      user.imageEditUsed = 0;
      user.usageLastResetDate = new Date();
    }

    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0); // midnight UTC, adjust if needed

    // Case 1: User still within free daily limit
    if (user.imageEditUsed < DAILY_LIMIT) {
      return { success: true, usedCredits: false };
    }

    // Case 2: Daily free limit reached, but user has credits
    if (user.credits > 0) {
      return {
        success: true,
        usedCredits: true,
        message: "Free limit reached, used 1 credit instead."
      };
    }

    // Case 3: Limit reached AND no credits left
    return {
      success: false,
      error: `Your daily limit resets at ${resetAt.toLocaleString()}, or buy credits to continue editing.`,
    };
  }

  const usage = await checkUsageLimit(user);
  if (!usage.success) {
    return NextResponse.json(usage, { status: 403 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      {
        success: false,
        error: "Google AI API key not configured",
        code: "MISSING_API_KEY",
      },
      { status: 500 }
    );
  }

  // Set processing state
  user.isProcessing = true;
  await user.save();

  try {
    const {data, selectedStyle} = await request.json();

    let style;
    if (selectedStyle == '3DFigurine') {
        style = "Create a 1/7 scale commercialized figurine of the characters in the picture, in a realistic style and placed in a real environment. The figurine should be on a computer desk with a round transparent acrylic base (no text on the base). The computer screen should display the brush modeling process of this figurine. Next to the computer screen, place a BANDAI-style toy packaging box printed with the original artwork. The packaging should feature two-dimensional flat illustrations. Please turn this photo into a figurine. Behind it, place a model packaging box with the character from the photo printed on it. In front of the box, on a round plastic base, place the figurine version of the photo I provided. The PVC material of the figurine should be clearly represented. It would be even better if the background is indoors."

    } else if (selectedStyle == 'viralHug') {
        style = "A Polaroid-style photograph of both persons posing cutely together. The photo should have a natural, ordinary feel, with a slight blur and consistent lighting, as if taken with a flash in a dim room. The background should feature white curtains. Keep the faces unchanged but capture a cozy, candid vibe between the two—like a sweet moment frozen on film."
        
    } else if (selectedStyle == 'partyHug') {
        style = "Generate a photo of these two people together taken with a Polaroid camera. The photo should have a slight blur and a consistent light source, like a flash from a dark room, scattered throughout the photo. Don't change the faces of people. The background behind those two people can be a party."
        
    } else if (selectedStyle == 'garbaLook') {
        style = "Generate a hyper-realistic image based on the reference photo. The woman's face, expression, smile, hairstyle, and pose should exactly match the uploaded image. She is wearing a traditional black lehenga with colorful mirror work and embroidery. The dupatta is multicolored with detailed patchwork and mirror embellishments, flowing beautifully as she twirls. The background should be festive, with colorful triangular flags, warm bokeh lights, and people blurred out in traditional outfits. Preserve the same joyful and graceful mood as in the reference photo. Match the outfit, jewelry, and hair accessories exactly. Make sure the lighting and colors are vibrant and similar to the uploaded image"
        
    } else if (selectedStyle == 'vintageShadowCouple') {
        style = "Create a retro, vintage-inspired image - grainy yet bright - based on the reference picture. The girl should be draped in a perfect purple chiffon, Pinterest-style aesthetic saree. The vibe must capture the essence of a 90s movie dark-brown-haired baddie, with silky hair and a small flower tucked visibly into her hair, enhanced by a windy, romantic atmosphere. She is standing against a wall with the shadow of a tree ,where deep shadows and dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect. Her pose should suggest that she is adjusting her hair. And the boy must wear black shirt with suitable pants add watch he must be behind the girl"
        
    } else if (selectedStyle == 'retroSareeCouple') {
        style = "He will be holding my saree pallu in his hand, dressed in a retro style with a black shirt, carrying a Dev Anand-inspired look. I will be in a perfect plain chiffon saree, red in color, giving a Pinteresty aesthetic retro vibe. Think of a 90s movie feel — dark brown wavy curly hair with a small flower tucked visibly into the curls, romanticizing in a windy environment. I'll be standing against a solid wall with deep shadows and contrast drama, creating a mysterious and artistic atmosphere. The lighting will be warm with golden tones, evoking a sunset or golden hour glow. The background will stay minimalistic and slightly textured, while my expression will be moody, calm, yet happy and introspective."
        
    } else if (selectedStyle == 'retroRedBoy') {
        style = "Create a retro, vintage-style image—grainy yet bright—based on the reference picture, but with the person wearing a plain red kurta in a Pinterest-inspired aesthetic, reminiscent of a 90s movie. The person has black hair with brown shades, romanticizing the windy environment. He is standing against a solid wall with deep shadows and high-contrast drama, creating a mysterious and artistic atmosphere. The lighting should be warm with golden tones, evoking a sunset or golden hour glow. The background is minimalist and slightly textured, and his expression is moody—calm yet happy and introspective."
        
    } else if (selectedStyle == 'floatingBooks') {
        style = "A surreal black-and-white cinematic portrait of a person wearing headphones, eyes closed, lost in music. The person is standing in a dimly lit room with a stack of books on a table beside the person. Papers and books float in mid-air, creating a dreamy motion blur effect. The lighting is dramatic, with a soft glow on the person's face highlighting the person's relaxed expression. The person's loose clothes adds to the moody, artistic vibe."
        
    } else if (selectedStyle == 'retroRedSaree') {
        style = "Create a retro, vintage-inspired image — grainy yet bright — based on the reference picture. The girl should be draped in a perfect red, Pinterest-style aesthetic retro saree. The vibe must capture the essence of a 90s movie brown -haired baddie, with wavy curls and a small flower tucked visibly into her hair, enhanced by a windy, romantic atmosphere. She stands against a solid wall, where deep shadows and dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect."
        
    } else if (selectedStyle == 'vintageBloomSaree') {
        style = "Create a retro, vintage-inspired image — grainy yet bright — based on the reference picture. The girl should be draped in a perfect blue cotton saree with small white flower prints, paired with a white blouse with sleeves above the elbow, styled in a Pinterest-inspired aesthetic. The vibe must capture the essence of a 90s movie dark-brown-haired baddie, with silky hair and a small flower tucked visibly into her hair, enhanced by a windy, romantic atmosphere. She is sitting on a wooden bench as a few leaves blow in the air, while dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect. Her pose should suggest that she is reading a book."
        
    } else if (selectedStyle == 'celebrityNightSelfie') {
        style = "Create an image of me and the celebrity in a nighttime street taking a selfie, smiling with eyes slightly closed and the celebrity looking directly at the camera. The background is slightly blurred, showing city lights, people, and vehicles, giving a lively urban atmosphere. Warm lighting from nearby shops and streetlights adds a cozy ambiance."
        
    } else if (selectedStyle == 'moodyMirror') {
        style = "Create a highly realistic mirror selfie portrait using the uploaded face as the main subject. Scene setup: The person is sitting casually on the floor against a wall completely covered with old newspapers. Pose: Natural, relaxed pose with one hand resting against the cheek and the other holding a smartphone to take the mirror selfie. Lighting: Dim, moody lighting with soft shadows. Add a dreamy glow and a slight lens flare coming from the phone's flash to create an atmospheric effect. Styling: Modern casual outfit (simple top, loose pants), minimal accessories like a thin bracelet. Mood & Aesthetic: Cinematic, retro-inspired tones with a slightly soft and dreamy vibe. Keep it realistic — visible skin texture, matte finish, natural hair flow, subtle details like pores and slight imperfections. Camera & Effects: Medium shot framing (waist up), mirror reflection perspective, light blur or haze around the flash for added atmosphere. Overall feel: Aesthetic, moody, realistic yet dreamy selfie with nostalgic tones, focusing on authenticity rather than perfection."
        
    } else {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid style type",
            code: "INVALID_STYLE",
          },
          { status: 400 }
        );
    }

    const prompt = style;
    const images: string[] = data.images || [];

    // ✅ Validation
    if (images.length > MAX_IMAGES) {
      return NextResponse.json(
        {
          success: false,
          error: `You can only upload up to ${MAX_IMAGES} images.`,
          code: "TOO_MANY_IMAGES",
        },
        { status: 400 }
      );
    }

    const imageParts: any[] = [{ text: prompt }];

    for (const img of images) {
      // remove base64 header
      const base64Data = img.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");

      // check size (bytes → MB)
      const sizeMB = buffer.length / (1024 * 1024);
      if (sizeMB > MAX_SIZE_MB) {
        return NextResponse.json(
          {
            success: false,
            error: `Each image must be less than ${MAX_SIZE_MB}MB.`,
            code: "IMAGE_TOO_LARGE",
          },
          { status: 400 }
        );
      }

      imageParts.push({
        inlineData: { mimeType: "image/png", data: base64Data },
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image-preview",
      contents: [
        {
          role: "user",
          parts: imageParts,
        },
      ],
    });

    let generatedImg: Buffer | null = null;

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        generatedImg = Buffer.from(part.inlineData.data!, "base64");
      }
    }

    if (!generatedImg) {
      return NextResponse.json(
        {
          success: false,
          error: "No image returned from Gemini",
          code: "NO_IMAGE",
        },
        { status: 500 }
      );
    }

    // ✅ Upload to S3
    const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({
      generatedImg,
    });

    const uploadedImgUrl = { originalImageUrl, compressedImageUrl }

    // Update user usage/credits based on earlier check
    if (usage.usedCredits) {
      user.credits -= 1;
    } else {
      user.imageEditUsed += 1;
    }

    await user.save();

    return NextResponse.json({
      success: true,
      res: uploadedImgUrl,
      message: usage.message || undefined
    });

  } catch (err: any) {
    console.error("error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Something went wrong",
        code: "SERVER_ERROR",
      },
      { status: 500 }
    );
  } finally {
    // Always reset processing state
    user.isProcessing = false;
    await user.save();
  }
}