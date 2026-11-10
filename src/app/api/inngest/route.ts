import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { generateThumbnail } from "@/inngest/functions/generateImage";
import { enhanceImage } from "@/inngest/functions/enhanceImage";
import { editImage } from "@/inngest/functions/editImage";
import { generateStandaloneImage } from '@/inngest/functions/generateStandaloneImage';

// Create an API that serves zero or more Inngest functions
export const { GET, POST, PUT } = serve({
    client: inngest,
    functions: [
        generateThumbnail,
        enhanceImage, // Finish previously queued jobs; enhancement creation endpoints are retired.
        editImage,
        generateStandaloneImage,
    ],
});
