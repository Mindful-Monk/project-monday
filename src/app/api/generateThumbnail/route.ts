import { thumbnailCreditCost } from '@/lib/creditCosts';
import { readImageRequest, validateInputImages, generationRequestSchema } from '@/lib/imageRequest';
import { getServerSession } from 'next-auth';
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from '../auth/[...nextauth]/options';
import { inngest } from '@/inngest/client';
import convertBufferToPublicUrl from '@/lib/convertBufferToPublicUrl';
import { createJob, failJob, JobValidationError } from '@/lib/jobService';
import dbConnect from '@/dbConnect/dbConnect';
import { attachProjectJob, validateProjectSubmission, syncProjectJob, ProjectError } from '@/lib/projectService';
import { FACE_LIMITS, REFERENCE_LIMITS } from '@/lib/uploadValidation';

export async function POST(request: NextRequest) {
  let submittedJobId: string | undefined;
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, message: "Sign in again to generate a thumbnail." }, { status: 401 });
    }

    const userId = session.user.id;

    const allowedOrigin = process.env.NEXT_PUBLIC_API_URL;
    if (request.headers.get("origin") !== allowedOrigin) {
      return NextResponse.json({ success: false, message: "Refresh this page and try again." }, { status: 403 });
    }

    await dbConnect();
    const data = await readImageRequest(request, generationRequestSchema);
    const project = await validateProjectSubmission(userId, data.project);
    await validateInputImages([...(data.data.faceImages || []), ...(data.data.styleImages || []), ...(data.data.referenceImages || [])]);

    const modelVersion = data.data.modelVersion;
    const cost = thumbnailCreditCost(data.data);

    // --- LOAD USER & PLAN ---
    await dbConnect();
    const User = (await import('@/models/user.model')).default;
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    const userPlan: string = user.subscriptionPlan || 'Free';

    // Expired subscriptions block generation for paid plans
    if (userPlan !== 'Free' && user.subscriptionStatus === 'expired') {
      return NextResponse.json({ success: false, message: 'Subscription expired. Please renew your subscription.' }, { status: 402 });
    }

    const payload = data.data;
    if (payload.modelVersion === 'V3' && ((payload.inputMode && payload.inputMode !== 'videoTitle') || payload.referenceImages?.length || payload.styleImages?.length)) return NextResponse.json({ success: false, message: 'Choose V4 or V4 Mini to use a script, YouTube link, reference thumbnail or saved style. V3 supports video titles and face photos.' }, { status: 422 });
    if ((payload.faceImages?.length || 0) > (FACE_LIMITS[userPlan] ?? 1)) return NextResponse.json({ success: false, message: `Your ${userPlan} plan allows up to ${FACE_LIMITS[userPlan] ?? 1} face photos per generation. Remove extra photos or upgrade your plan.` }, { status: 403 });
    if (userPlan === 'Free' && payload.modelVersion !== 'V4') return NextResponse.json({ success: false, message: 'Your Free plan supports V4. Choose V4 or upgrade your plan to use V4 Mini or V3.' }, { status: 403 });
    // Starting from a YouTube link adds its source thumbnail automatically. It is
    // separate from the reference photos the user can attach on their plan.
    const references = payload.referenceImages || [];
    const lastReference = references.at(-1);
    const youtubeSource = payload.inputMode === 'videoLink' && lastReference && /^https:\/\/(?:img\.youtube\.com|i\.ytimg\.com)\/vi\/[\w-]{11}\/(?:maxresdefault|hqdefault)\.jpg$/.test(lastReference);
    const attachedReferences = references.length - (youtubeSource ? 1 : 0);
    const referenceLimit = REFERENCE_LIMITS[userPlan] ?? 0;
    if (attachedReferences > referenceLimit) return NextResponse.json({ success: false, message: `Your ${userPlan} plan allows ${referenceLimit} reference images per generation. Remove extra references or upgrade your plan.` }, { status: 403 });

    const restrictedFeatures: string[] = [];

    // --- FEATURE ACCESS CONTROL (Basic & Free) ---
    if (userPlan === 'Basic' || userPlan === 'Free') {
      if (payload.aspectRatio && payload.aspectRatio !== '16:9') {
        restrictedFeatures.push('Custom Aspect Ratio');
      }
    }

    if (restrictedFeatures.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Your ${userPlan} plan supports 16:9 thumbnails. Choose 16:9 or upgrade to Plus or Pro for other aspect ratios.`,
        details: restrictedFeatures
      }, { status: 403 });
    }

    // Create job (validates concurrent limits + credits)
    const { job } = await createJob(userId, 'generate', cost);
    submittedJobId = job._id.toString();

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
      throw uploadError;
    }

    await attachProjectJob(userId, project, job._id.toString(), { type: 'generate', title: data.data.videoTitle, aspectRatio: data.data.aspectRatio });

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
      },
    });

    return NextResponse.json({
      success: true,
      jobId: job._id.toString(),
      uploadedImages: { faceImages: faceImageUrls, styleImages: styleImageUrls, referenceImages: referenceImageUrls },
      message: "Image generation started."
    }, { status: 202, headers: { 'Cache-Control': 'private, no-store' } });

  } catch (error: any) {
    if (submittedJobId) {
      await failJob(submittedJobId, 'Could not start generation. Please try again.');
      await syncProjectJob(submittedJobId);
    }
    if (error instanceof ProjectError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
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
