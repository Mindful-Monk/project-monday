import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { generateThumbnail } from "@/inngest/functions/generateImage";

// Create an API that serves zero or more Inngest functions
export const { GET, POST, PUT } = serve({
    client: inngest,
    functions: [
        generateThumbnail,
    ],
});
