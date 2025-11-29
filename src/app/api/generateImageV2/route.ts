import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import User from '@/models/user.model';
import { inngest } from '@/inngest/client';

// CONFIGURABLE: Maximum processing time before lock expires (in minutes)
const MAX_PROCESSING_TIME_MINUTES = 2;

export async function POST(request: NextRequest) {
  let userId: string | null = null;
  let lockAcquired = false;

  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    userId = session?.user.id;

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const data = await request.json();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }

    // Normalize undefined/null to false for isProcessing
    const isCurrentlyProcessing = user.isProcessing === true;
    const processingStartedAt = user.processingStartedAt;

    // Check if lock is expired (stale lock detection)
    if (isCurrentlyProcessing && processingStartedAt) {
      const lockAge = Date.now() - new Date(processingStartedAt).getTime();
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
    } else if (isCurrentlyProcessing && !processingStartedAt) {
      // Lock exists but no timestamp - treat as stale
      console.warn(`Lock without timestamp detected for user ${userId}. Auto-releasing.`);
      await User.findByIdAndUpdate(userId, {
        isProcessing: false,
        processingStartedAt: null
      });
    }
    // If isProcessing is false/undefined/null, proceed normally (no lock exists)

    const hasFaceImage = !!(data.data.faceImages && data.data.faceImages.length > 0);
    const cost = hasFaceImage ? 4 : 3;

    if (user.credits < cost) {
      return NextResponse.json({
        success: false,
        message: "Not enough credits. Please buy credits"
      }, { status: 402 });
    }

    // Atomic lock acquisition with findOneAndUpdate
    // Match on: _id AND (isProcessing is false OR isProcessing doesn't exist OR isProcessing is null)
    const lockedUser = await User.findOneAndUpdate(
      {
        _id: userId,
        $or: [
          { isProcessing: false },
          { isProcessing: { $exists: false } },
          { isProcessing: null }
        ]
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

    // If there are face images, upload them to S3 first to avoid payload size limits
    let faceImageUrls: string[] = [];
    if (data.data.faceImages && data.data.faceImages.length > 0) {
      try {
        const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
        const { randomBytes } = await import("crypto");

        const s3 = new S3Client({
          region: process.env.AWS_REGION!,
          credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
          },
        });

        // Upload all face images
        for (const base64Image of data.data.faceImages) {
          // Convert base64 to buffer
          const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
          const buffer = Buffer.from(base64Data, 'base64');

          const fileName = `face-uploads/${userId}-${Date.now()}-${randomBytes(8).toString('hex')}.jpg`;

          await s3.send(new PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET!,
            Key: fileName,
            Body: buffer,
            ContentType: 'image/jpeg',
          }));

          const url = `https://${process.env.CLOUDFRONT_DOMAIN}/${fileName}`;
          faceImageUrls.push(url);
        }
        console.log('Face images uploaded to S3:', faceImageUrls);
      } catch (uploadError) {
        console.error('Error uploading face images:', uploadError);
        // Continue without face images rather than failing
      }
    }

    // Prepare data for Inngest (replace base64 face images with URLs)
    const inngestData = {
      ...data,
      data: {
        ...data.data,
        faceImages: faceImageUrls.length > 0 ? faceImageUrls : undefined, // Replace base64 with S3 URLs
      }
    };

    // Send event to Inngest for async processing
    const event = await inngest.send({
      name: "image.generate",
      data: {
        userId,
        data: inngestData,
        cost,
      },
    });

    // Return immediately with job ID
    return NextResponse.json({
      success: true,
      jobId: event.ids[0],
      message: "Image generation started. Use the job ID to check status."
    }, { status: 202 }); // 202 Accepted

  } catch (error) {
    console.error("Image generation error:", error);

    // Release lock on error
    if (lockAcquired && userId) {
      try {
        await User.findByIdAndUpdate(userId, {
          isProcessing: false,
          processingStartedAt: null
        });
      } catch (unlockError) {
        console.error(`CRITICAL: Failed to release lock for user ${userId}:`, unlockError);
      }
    }

    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}