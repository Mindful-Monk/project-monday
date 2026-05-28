import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { createJob, validateUserForJob, JobValidationError } from '@/lib/jobService';
import dbConnect from '@/dbConnect/dbConnect';
import { getCountryFromIp } from '@/lib/getCountryFromIp';
import GeneratedImage from '@/models/generatedImage.model';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    await dbConnect();
    const data = await request.json();

    // Calculate cost
    const hasFaceImages = !!(data.data.faceImages && data.data.faceImages.length > 0);
    const hasReferenceImages = !!(data.data.referenceImages && data.data.referenceImages.length > 0);
    const hasStyle = !!(data.data.style && data.data.style.trim() !== '');
    const modelVersion = data.data.modelVersion;
    let cost: number;
    if (modelVersion === 'V3') {
      cost = hasFaceImages ? 4 : 3;
    } else if (modelVersion === 'V4') {
      cost = (hasFaceImages || hasReferenceImages || hasStyle) ? 5 : 4;
    } else if (modelVersion === 'V4_mini') {
      cost = (hasFaceImages || hasReferenceImages || hasStyle) ? 3 : 2;
    } else {
      cost = 4;
    }

    // --- LOAD USER & PLAN ---
    await dbConnect();
    const User = (await import('@/models/user.model')).default;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const userPlan: string = user.subscriptionPlan || 'Free';

    // Expired subscriptions should only block users on paid plans (downgraded to Free is allowed to generate under free weekly limit)
    if (userPlan !== 'Free' && user.subscriptionStatus === 'expired') {
      return NextResponse.json({ success: false, message: 'Subscription expired. Please renew your subscription.' }, { status: 402 });
    }

    const payload = data.data;
    const totalCredits = (user.credits || 0) + (user.subscriptionCredits || 0);
    const isFreeGeneration = totalCredits < cost;

    const restrictedFeatures: string[] = [];

    // --- FEATURE ACCESS CONTROL (Basic & Free) ---
    if (userPlan === 'Basic' || userPlan === 'Free') {
      if (payload.aspectRatio && payload.aspectRatio !== '16:9') {
        restrictedFeatures.push('Custom Aspect Ratio');
      }

      // If it's a free generation, they are locked to V4_mini. If they have credits, they are locked to V4.
      const expectedDefaultModel = isFreeGeneration ? 'V4_mini' : 'V4';
      if (payload.modelVersion && payload.modelVersion !== expectedDefaultModel) {
        restrictedFeatures.push('Custom Model Version');
      }
    }

    if (restrictedFeatures.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Plan Upgrade Required. The following features are not available on your plan: ${restrictedFeatures.join(', ')}.`,
        details: restrictedFeatures
      }, { status: 403 });
    }

    // --- WEEKLY LIMITS FOR FREE/BASIC PLANS (Only if isFreeGeneration) ---
    if (isFreeGeneration && (userPlan === 'Free' || userPlan === 'Basic')) {
      const forwarded = request.headers.get('x-forwarded-for');
      const ip = forwarded?.split(',')[0] ?? '127.0.0.1';
      let userCountryCode = await getCountryFromIp(ip);

      // Local development geolocation fallback
      if (!userCountryCode && (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.'))) {
        userCountryCode = process.env.DEV_COUNTRY_CODE || 'IN';
      }

      const isIndianAudience = userCountryCode === 'IN' || userCountryCode === 'PK' || userCountryCode === 'BD';

      let weeklyLimit = 10;
      if (userPlan === 'Free') {
        weeklyLimit = isIndianAudience
          ? parseInt(process.env.WEEKLY_LIMIT_INDIA || "15", 10)
          : parseInt(process.env.WEEKLY_LIMIT_GLOBAL || "10", 10);
      } else {
        weeklyLimit = isIndianAudience
          ? parseInt(process.env.WEEKLY_LIMIT_INDIA || "2", 10)
          : parseInt(process.env.WEEKLY_LIMIT_GLOBAL || "1", 10);
      }

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      // Count ONLY free generations (isFreeGeneration: true) towards the weekly free limit
      const weeklyCount = await GeneratedImage.countDocuments({
        userId: user._id,
        isFreeGeneration: true,
        createdAt: { $gte: oneWeekAgo }
      });

      if (weeklyCount >= weeklyLimit) {
        const oldestDoc = await GeneratedImage.findOne({
          userId: user._id,
          isFreeGeneration: true,
          createdAt: { $gte: oneWeekAgo }
        }).sort({ createdAt: 1 }).select('createdAt').lean() as any;

        const oldestCreatedAt = oldestDoc ? oldestDoc.createdAt : oneWeekAgo;
        const resetTime = new Date(oldestCreatedAt);
        resetTime.setDate(resetTime.getDate() + 7);

        const formattedReset = resetTime.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });

        return NextResponse.json({
          success: false,
          message: `Weekly limit reached. Limit resets on ${formattedReset}. Upgrade your plan to continue.`
        }, { status: 429 });
      }
    } else if (!isFreeGeneration) {
      // Standard paid credit validation (for non-Free generation, user must have enough credits)
      if (totalCredits < cost) {
        return NextResponse.json({ success: false, message: 'Not enough credits. Please buy credits.' }, { status: 402 });
      }
    }

    // Create job (validates concurrent limits)
    const skipCreditCheck = isFreeGeneration;
    const { job } = await createJob(userId, 'generate', cost, skipCreditCheck);

    // Upload all images to S3 to avoid Inngest payload size limits (256KB max)
    const uploadImagesToS3 = async (images: string[]): Promise<string[]> => {
      const urls: string[] = [];
      for (const img of images) {
        // Skip if already a URL (not base64)
        if (img.startsWith('http://') || img.startsWith('https://')) {
          urls.push(img);
          continue;
        }
        const base64Data = img.replace(/^data:image\/\w+;base64,/, '');
        const bufferImg = Buffer.from(base64Data, 'base64');
        const imageUrl = await convertBufferToPublicUrl({ bufferImg });
        urls.push(imageUrl);
      }
      return urls;
    };

    let faceImageUrls: string[] = [];
    let styleImageUrls: string[] = [];
    let referenceImageUrls: string[] = [];

    try {
      const [faces, styles, refs] = await Promise.all([
        data.data.faceImages?.length ? uploadImagesToS3(data.data.faceImages) : Promise.resolve([]),
        data.data.styleImages?.length ? uploadImagesToS3(data.data.styleImages) : Promise.resolve([]),
        data.data.referenceImages?.length ? uploadImagesToS3(data.data.referenceImages) : Promise.resolve([]),
      ]);
      faceImageUrls = faces;
      styleImageUrls = styles;
      referenceImageUrls = refs;
    } catch (uploadError) {
      console.error('Error uploading images to S3:', uploadError);
    }

    // Prepare data for Inngest — all images are now URLs, not base64
    const inngestData = {
      ...data,
      data: {
        ...data.data,
        faceImages: faceImageUrls,
        styleImages: styleImageUrls,
        referenceImages: referenceImageUrls,
      }
    };

    // Send event to Inngest
    await inngest.send({
      name: "thumbnail.generate",
      data: {
        userId,
        jobId: job._id.toString(),
        data: inngestData,
        cost,
        modelVersion,
        isFreeGeneration,
      },
    });

    return NextResponse.json({
      success: true,
      jobId: job._id.toString(),
      message: "Image generation started."
    }, { status: 202 });

  } catch (error: any) {
    if (error instanceof JobValidationError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Image generation error:", error);
    return NextResponse.json({
      success: false,
      message: "Internal server error. Please try again",
    }, { status: 500 });
  }
}