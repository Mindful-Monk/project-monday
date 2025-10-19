import uploadImgToS3 from "@/lib/uploadImgToS3";
import { GoogleGenAI } from "@google/genai";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";

const MAX_IMAGES = 7;
const MAX_SIZE_MB = 10;
const cost = 1;

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 2;

// Style prompts mapping
const STYLE_PROMPTS: Record<string, string> = {
  '3DFigurine': "Create a 1/7 scale commercialized figurine of the characters in the picture, in a realistic style and placed in a real environment. The figurine should be on a computer desk with a round transparent acrylic base (no text on the base). The computer screen should display the brush modeling process of this figurine. Next to the computer screen, place a BANDAI-style toy packaging box printed with the original artwork. The packaging should feature two-dimensional flat illustrations. Please turn this photo into a figurine. Behind it, place a model packaging box with the character from the photo printed on it. In front of the box, on a round plastic base, place the figurine version of the photo I provided. The PVC material of the figurine should be clearly represented. It would be even better if the background is indoors.",

  'viralHug': "A Polaroid-style photograph of both persons posing cutely together. The photo should have a natural, ordinary feel, with a slight blur and consistent lighting, as if taken with a flash in a dim room. The background should feature white curtains. Keep the faces unchanged but capture a cozy, candid vibe between the two—like a sweet moment frozen on film.",

  'partyHug': "Generate a photo of these two people together taken with a Polaroid camera. The photo should have a slight blur and a consistent light source, like a flash from a dark room, scattered throughout the photo. Don't change the faces of people. The background behind those two people can be a party.",

  'garbaLook': "Generate a hyper-realistic image based on the reference photo. The woman's face, expression, smile, hairstyle, and pose should exactly match the uploaded image. She is wearing a traditional black lehenga with colorful mirror work and embroidery. The dupatta is multicolored with detailed patchwork and mirror embellishments, flowing beautifully as she twirls. The background should be festive, with colorful triangular flags, warm bokeh lights, and people blurred out in traditional outfits. Preserve the same joyful and graceful mood as in the reference photo. Match the outfit, jewelry, and hair accessories exactly. Make sure the lighting and colors are vibrant and similar to the uploaded image",

  'vintageShadowCouple': "Create a retro, vintage-inspired image - grainy yet bright - based on the reference picture. The girl should be draped in a perfect purple chiffon, Pinterest-style aesthetic saree. The vibe must capture the essence of a 90s movie dark-brown-haired baddie, with silky hair and a small flower tucked visibly into her hair, enhanced by a windy, romantic atmosphere. She is standing against a wall with the shadow of a tree ,where deep shadows and dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect. Her pose should suggest that she is adjusting her hair. And the boy must wear black shirt with suitable pants add watch he must be behind the girl",

  'retroSareeCouple': "He will be holding my saree pallu in his hand, dressed in a retro style with a black shirt, carrying a Dev Anand-inspired look. I will be in a perfect plain chiffon saree, red in color, giving a Pinteresty aesthetic retro vibe. Think of a 90s movie feel — dark brown wavy curly hair with a small flower tucked visibly into the curls, romanticizing in a windy environment. I'll be standing against a solid wall with deep shadows and contrast drama, creating a mysterious and artistic atmosphere. The lighting will be warm with golden tones, evoking a sunset or golden hour glow. The background will stay minimalistic and slightly textured, while my expression will be moody, calm, yet happy and introspective.",

  'retroRedBoy': "Create a retro, vintage-style image—grainy yet bright—based on the reference picture, but with the person wearing a plain red kurta in a Pinterest-inspired aesthetic, reminiscent of a 90s movie. The person has black hair with brown shades, romanticizing the windy environment. He is standing against a solid wall with deep shadows and high-contrast drama, creating a mysterious and artistic atmosphere. The lighting should be warm with golden tones, evoking a sunset or golden hour glow. The background is minimalist and slightly textured, and his expression is moody—calm yet happy and introspective.",

  'floatingBooks': "A surreal black-and-white cinematic portrait of a person wearing headphones, eyes closed, lost in music. The person is standing in a dimly lit room with a stack of books on a table beside the person. Papers and books float in mid-air, creating a dreamy motion blur effect. The lighting is dramatic, with a soft glow on the person's face highlighting the person's relaxed expression. The person's loose clothes adds to the moody, artistic vibe.",

  'retroRedSaree': "Create a retro, vintage-inspired image — grainy yet bright — based on the reference picture. The girl should be draped in a perfect red, Pinterest-style aesthetic retro saree. The vibe must capture the essence of a 90s movie brown -haired baddie, with wavy curls and a small flower tucked visibly into her hair, enhanced by a windy, romantic atmosphere. She stands against a solid wall, where deep shadows and dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect.",

  'vintageBloomSaree': "Create a retro, vintage-inspired image — grainy yet bright — based on the reference picture. The girl should be draped in a perfect blue cotton saree with small white flower prints, paired with a white blouse with sleeves above the elbow, styled in a Pinterest-inspired aesthetic. The vibe must capture the essence of a 90s movie dark-brown-haired baddie, with silky hair and a small flower tucked visibly into her hair, enhanced by a windy, romantic atmosphere. She is sitting on a wooden bench as a few leaves blow in the air, while dramatic contrasts add mystery and artistry to the scene, creating a moody yet enchanting cinematic effect. Her pose should suggest that she is reading a book.",

  'celebrityNightSelfie': "Create an image of me and the celebrity in a nighttime street taking a selfie, smiling with eyes slightly closed and the celebrity looking directly at the camera. The background is slightly blurred, showing city lights, people, and vehicles, giving a lively urban atmosphere. Warm lighting from nearby shops and streetlights adds a cozy ambiance.",

  'moodyMirror': "Create a highly realistic mirror selfie portrait using the uploaded face as the main subject. Scene setup: The person is sitting casually on the floor against a wall completely covered with old newspapers. Pose: Natural, relaxed pose with one hand resting against the cheek and the other holding a smartphone to take the mirror selfie. Lighting: Dim, moody lighting with soft shadows. Add a dreamy glow and a slight lens flare coming from the phone's flash to create an atmospheric effect. Styling: Modern casual outfit (simple top, loose pants), minimal accessories like a thin bracelet. Mood & Aesthetic: Cinematic, retro-inspired tones with a slightly soft and dreamy vibe. Keep it realistic — visible skin texture, matte finish, natural hair flow, subtle details like pores and slight imperfections. Camera & Effects: Medium shot framing (waist up), mirror reflection perspective, light blur or haze around the flash for added atmosphere. Overall feel: Aesthetic, moody, realistic yet dreamy selfie with nostalgic tones, focusing on authenticity rather than perfection.",

  'cyberBlur': "A textured, abstract portrait of a person in profile view, wearing sleek silver augmented reality or VR-style glasses. The figure is shown from the shoulders up, dressed in a green work jacket. The image is intentionally blurred with strong horizontal motion blur. The person's features are indistinct due to the blur, emphasizing the futuristic eyewear and overall silhouette rather than facial detail. The background is minimal and light-colored, enhancing the motion effect and giving a clean, cyber-futuristic vibe. The texture of the image has a grainy, digital, blending streetwear and futuristic aesthetics.",

  'dreamscape': "A cinematic, moody photograph of a young person (same face as reference) standing in a lush green field of tall grass beneath a cloudy, overcast sky. They are wearing a loose, dark button-up shirt paired with dark trousers. The posture is expressive and dramatic—leaning slightly backward with one arm outstretched and palm open, as if embracing the wind or the moment. Their head is tilted back, eyes closed, wearing large over-ear silver headphones that convey a sense of calm and emotional release. The perspective is slightly tilted, adding a dynamic and artistic angle to the composition. The atmosphere feels introspective and cinematic, blending natural beauty with emotional depth.",

  'goldenShadow': "A cinematic portrait of me, keeping my real face unchanged. I am standing close to a wall, my upper body slightly turned toward it, with my right shoulder leaning in while the rest of my torso angles outward. My arms hang naturally at my sides in a relaxed, casual manner. My head is tilted slightly to the right, and I am looking off into the distance with a calm, thoughtful expression, as if lost in contemplation. I am wearing a loose-fitting plain black T-shirt made of soft cotton fabric, draping casually over my shoulders and torso. Around my neck is a thin, minimalistic necklace that adds a subtle accessory detail. The lighting is dramatic and golden, as if from a setting sun, casting long rectangular patterns of light and shadow across the wall behind me. My silhouette and hair create a strong shadow on the wall, adding depth and atmosphere. Warm light illuminates part of my face and hair, while the rest falls into soft shadow, producing a moody cinematic effect. The camera is positioned at eye level, framed from the waist up with a portrait focal length of about 85mm. The perspective feels intimate and natural, emphasizing the interplay of light, shadow, and mood. Style: Cinematic, editorial portrait photography, moody sunset lighting, natural shadows, professional fashion vibe, same face.",

  'urbanNeon': "A cinematic urban portrait of me, keeping my real face unchanged. I am standing upright, viewed from a low angle that makes me appear taller and more dominant in the frame. My head is tilted slightly upward, and my gaze is directed just above the camera, as if looking toward the light, giving a confident yet thoughtful expression. My lips are closed, and the lighting accentuates my jawline. My arms rest naturally at my sides, out of focus, keeping the pose strong and minimal. I am wearing a thick, oversized puffer jacket in a matte dark color, with a high collar that adds volume around my neck and shoulders. The fabric has a smooth, padded texture that reflects ambient light, emphasizing its structure. On my face are large, modern eyeglasses with thick dark frames, adding a bold accessory detail. My hairstyle is slightly curly and voluminous, complementing the casual yet stylish streetwear vibe. The background glows with neon yellow-orange light, featuring a large curved LED-like streak arching across behind me, creating a futuristic and dynamic atmosphere. The warm illumination casts dramatic highlights and shadows across my face and jacket, bathing the entire scene in golden tones. The camera angle is from below (low-angle shot), framed from the chest up, emphasizing perspective and strength. The lens is equivalent to a portrait focal length of about 50–85mm, maintaining natural proportions while enhancing depth and intensity. Style: Cinematic, urban streetwear, futuristic neon glow, moody low-angle portrait, modern fashion photography, same face.",

  'monochromeEditorial': "A cinematic urban portrait of me, keeping my real face unchanged. I am seated casually on outdoor stone steps in front of a modern building entrance, leaning slightly forward with a confident yet contemplative posture. One elbow rests naturally on a bent knee, with my hand raised near my temple in a thoughtful gesture, while the opposite arm hangs more loosely, hand relaxed and extended downward. My legs are bent comfortably and slightly apart, grounding the pose with strength and presence. My gaze is fixed directly toward the camera—steady, calm, and powerful, radiating quiet intensity. I am wearing a monochromatic black outfit: a fitted turtleneck layered under a tailored black coat with a wide collar and subtle texture, paired with slim black trousers. The coat has a modern, minimal aesthetic with a matte finish that absorbs light, adding depth. No visible accessories—emphasizing clean sophistication and timeless style. The background reveals an urban building with glass doors and softly glowing warm interior lights, contrasting against the darker tones of my outfit. The lighting is warm, cinematic, and diffused—illuminating my face and upper body while casting gentle shadows that enhance depth and drama. The portrait is captured slightly from below (low angle), framed from the knees upward to emphasize strength and presence. The lens effect resembles a portrait focal length (50–85mm), producing natural proportions and a shallow depth of field—keeping me sharp while the background falls into a soft cinematic blur. Style: Cinematic, moody urban portrait, Editorial fashion photography, Minimalist monochrome aesthetic, Professional model vibe",

  'playfulEditorial': "A striking modern advertisement featuring a stylish, confident person (use uploaded picture as face reference) wearing glasses, sitting with presence on a bold, contemporary royal blue armchair. They are dressed in a bright cobalt blue outfit with vivid orange geometric patterns, paired with chunky white sneakers and clean white socks. The background is a smooth blue gradient with a large abstract graphic shape, creating a bold visual contrast. The overall aesthetic is minimalist, playful, and modern, with an ultra-clean, vibrant, high-fashion editorial look. No text.",

  'minimalVogue': "A Vogue fashion editorial cover on a clean white background, featuring a striking portrait of a stylish young person (use uploaded picture as face reference). They wear a loose white shirt with rolled-up sleeves, posing with one arm partly covering their face in a dramatic, high-fashion gesture, while a metallic wristwatch remains visible as a refined detail. The composition is minimal, elegant, and modern, with crisp lighting that emphasizes sophistication and editorial style. Aspect ratio: 4:5 vertical.",

  'highFashionClassic': "A cinematic fashion editorial portrait of a stylish, confident person (use uploaded picture as face reference) seated gracefully in a modern white leather armchair with wooden accents. They wear a sharp, tailored all-white suit with a plain white shirt underneath and matching white shoes, exuding refinement and sophistication. Round eyeglasses enhance their intellectual and elegant look, while one hand rests casually and the other holds a glass of red wine balanced gracefully between their fingers. The background is a warm gradient of reddish-orange tones with subtle mist or fog at floor level, creating a dramatic, moody atmosphere. Lighting is soft yet directional, highlighting sharp facial features and the textures of the suit. The overall style is ultra-detailed, high-fashion editorial photography with a luxurious, refined mood. Aspect ratio: 4:5 vertical. No text.",

  'goldenSerenity': "A serene portrait of a young person (preserve face 100% from uploaded picture) relaxing in a golden field of tall white grass during sunset. They are lying on their back with hands resting behind their head, wearing a red and black checkered flannel over a black shirt and black trousers, eyes closed as they listen to music through headphones. An open book rests on their chest with the back facing upward, while a small orange cat sleeps curled up beside them. The mood is calm, warm, and peaceful, with soft golden light and a dreamy, natural atmosphere. Ultra-detailed, cinematic editorial style. Aspect ratio: 4:5 vertical. No text.",

  'reflectiveEditorial': "Stylized studio portrait of me (use the uploaded picture as reference for the face) leaning slightly on a large reflective glass panel. Outfit: tailored all black suit, black loafers. Pose: hand in pocket, soft confident smirk. Reflection captures double perspective. Warm rim lighting adds fashion depth. Aspect ration: 4:5 vertical.",

  // '': "",
};

export async function POST(request: NextRequest) {
  let userId: string | null = null;
  let lockAcquired = false;

  try {
    // Check session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    userId = session?.user.id;

    // Validate origin
    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // Check API key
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

    // Parse request body
    const { data, selectedStyle } = await request.json();

    // Get user
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Check if lock is expired (stale lock detection)
    if (user.isProcessing && user.processingStartedAt) {
      const lockAge = Date.now() - new Date(user.processingStartedAt).getTime();
      const maxLockAge = MAX_PROCESSING_TIME_MINUTES * 60 * 1000;

      if (lockAge > maxLockAge) {
        console.warn(`Stale lock detected for user ${userId}. Auto-releasing.`);
        // Release stale lock
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
      } else {
        return NextResponse.json({
          success: false,
          message: "Please wait for your current request to complete before submitting another one"
        }, { status: 429 });
      }
    } else if (user.isProcessing) {
      // Lock exists but no timestamp - treat as stale
      console.warn(`Lock without timestamp detected for user ${userId}. Auto-releasing.`);
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
    }

    // Check if user has enough credits
    if (user.credits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }

    // Check if already processing
    if (user.isProcessing) {
      return NextResponse.json({
        success: false,
        message: "Please wait for your current request to complete before submitting another one"
      }, { status: 429 });
    }
    //Atomic lock acquisition with findOneAndUpdate
    const lockedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        isProcessing: false // Only acquire if not already processing
      },
      {
        isProcessing: true,
        processingStartedAt: new Date()
      },
      { new: true }
    );

    if (!lockedUser) {
      // Another request beat us to it
      return NextResponse.json({
        success: false,
        message: "Another request is already being processed"
      }, { status: 429 });
    }

    lockAcquired = true;

    // Validate style
    const prompt = STYLE_PROMPTS[selectedStyle];
    if (!prompt) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid style type",
          code: "INVALID_STYLE",
        },
        { status: 400 }
      );
    }

    const images: string[] = data.images || [];

    // Validate image count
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

    try {
      // Prepare image parts
      const imageParts: any[] = [{ text: prompt }];

      for (const img of images) {
        // Remove base64 header
        const base64Data = img.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        // Check size (bytes → MB)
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

      // Generate content with Gemini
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

      // Upload to S3
      const { originalImageUrl, compressedImageUrl } = await uploadImgToS3({
        generatedImg,
      });

      const uploadedImgUrl = { originalImageUrl, compressedImageUrl };

      // Update user: deduct credits and clear processing flag
      await User.findByIdAndUpdate(userId, {
        $inc: { credits: -cost },
        isProcessing: false,
        processingStartedAt: null
      });

      return NextResponse.json({
        success: true,
        res: uploadedImgUrl,
      }, { status: 200 });

    } catch (processingError) {
      console.error("Processing error:", processingError);
      // Credits NOT deducted on failure
      throw processingError;
    }

  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  } finally {
    // GUARANTEED lock release in finally block
    if (lockAcquired && userId) {
      try {
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
        console.log(`Lock released for user ${userId}`);
      } catch (unlockError) {
        console.error(`CRITICAL: Failed to release lock for user ${userId}:`, unlockError);
        // Consider sending an alert here (email, Sentry, etc.)
      }
    }
  }
}