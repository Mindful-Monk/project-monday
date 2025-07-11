import dbConnect from "@/dbConnect/dbConnect";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import User from "@/models/user.model";
import GeneratedImage from "@/models/generatedImage.model";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import mongoose from 'mongoose';

// Rate limiting store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Constants
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 20; // Max 20 image saves per window
const MAX_TEXT_LENGTH = 500;
const MAX_CUSTOM_INSTRUCTION_LENGTH = 1000;
const MAX_VIDEO_TITLE_LENGTH = 200;

// Validation schemas
const gptDataSchema = z.object({
  videoTitle: z.string()
    .trim()
    .max(MAX_VIDEO_TITLE_LENGTH, `Video title must be less than ${MAX_VIDEO_TITLE_LENGTH} characters`)
    .optional(),
  includeText: z.union([z.string(), z.boolean()]).optional(),
  textOnThumbnail: z.string()
    .trim()
    .max(MAX_TEXT_LENGTH, `Text on thumbnail must be less than ${MAX_TEXT_LENGTH} characters`)
    .optional(),
  includePerson: z.union([z.string(), z.boolean()]).optional(),
  style: z.string().trim().optional(),
  aspectRatio: z.string().trim().optional(),
  customInstruction: z.string()
    .trim()
    .max(MAX_CUSTOM_INSTRUCTION_LENGTH, `Custom instruction must be less than ${MAX_CUSTOM_INSTRUCTION_LENGTH} characters`)
    .optional(),
  modelVersion: z.string()
});

const uploadedImgUrlSchema = z.object({
  originalImageUrl: z.string()
    .url("Invalid original image URL format")
    .regex(/\.(jpg|jpeg|png|webp|gif)$/i, "Original image URL must end with a valid image extension"),
  compressedImageUrl: z.string()
    .url("Invalid compressed image URL format")
    .regex(/\.webp$/i, "Compressed image URL must be a WebP format")
    .optional(),
});

const requestBodySchema = z.object({
  uploadedImgUrl: uploadedImgUrlSchema,
  gptData: gptDataSchema,
});

// Types
interface RateLimitResult {
  allowed: boolean;
  remainingRequests: number;
  resetTime: number;
}

// Custom error classes
class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

class ValidationError extends ApiError {
  constructor(message: string, public field?: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTH_ERROR');
    this.name = 'AuthenticationError';
  }
}

class RateLimitError extends ApiError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_ERROR');
    this.name = 'RateLimitError';
  }
}

// Structured logging
interface LogContext {
  requestId: string;
  userId?: string;
  userAgent?: string;
  ip?: string;
  timestamp: string;
  [key: string]: any;
}

const logger = {
  info: (message: string, context: Partial<LogContext> = {}) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      ...context,
      timestamp: new Date().toISOString(),
    }));
  },
  
  error: (message: string, error?: any, context: Partial<LogContext> = {}) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      error: error?.message || error,
      stack: error?.stack,
      ...context,
      timestamp: new Date().toISOString(),
    }));
  },
  
  warn: (message: string, context: Partial<LogContext> = {}) => {
    console.warn(JSON.stringify({
      level: 'warn',
      message,
      ...context,
      timestamp: new Date().toISOString(),
    }));
  }
};

// Generate request ID
const generateRequestId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Rate limiting function
const checkRateLimit = (identifier: string): RateLimitResult => {
  const now = Date.now();
  const userLimit = rateLimitStore.get(identifier);
  
  if (!userLimit || now > userLimit.resetTime) {
    // Reset or initialize rate limit
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW
    });
    return {
      allowed: true,
      remainingRequests: RATE_LIMIT_MAX_REQUESTS - 1,
      resetTime: now + RATE_LIMIT_WINDOW
    };
  }
  
  if (userLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      remainingRequests: 0,
      resetTime: userLimit.resetTime
    };
  }
  
  // Increment count
  userLimit.count++;
  rateLimitStore.set(identifier, userLimit);
  
  return {
    allowed: true,
    remainingRequests: RATE_LIMIT_MAX_REQUESTS - userLimit.count,
    resetTime: userLimit.resetTime
  };
};

// Clean up expired rate limit entries
const cleanupRateLimit = () => {
  const now = Date.now();
  for (const [key, value] of rateLimitStore.entries()) {
    if (now > value.resetTime) {
      rateLimitStore.delete(key);
    }
  }
};

// Cleanup every 5 minutes
setInterval(cleanupRateLimit, 5 * 60 * 1000);

// Validate and sanitize input
const validateAndSanitizeInput = (body: any) => {
  try {
    const validated = requestBodySchema.parse(body);
    
    // Additional sanitization
    if (validated.gptData.videoTitle) {
      validated.gptData.videoTitle = validated.gptData.videoTitle.replace(/[<>]/g, '');
    }
    
    if (validated.gptData.textOnThumbnail) {
      validated.gptData.textOnThumbnail = validated.gptData.textOnThumbnail.replace(/[<>]/g, '');
    }
    
    if (validated.gptData.customInstruction) {
      validated.gptData.customInstruction = validated.gptData.customInstruction.replace(/[<>]/g, '');
    }
    
    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      throw new ValidationError(
        `${firstError.path.join('.')}: ${firstError.message}`,
        firstError.path.join('.')
      );
    }
    throw new ValidationError('Invalid input data');
  }
};

// Types for database operations
interface UserDocument {
  _id: string;
  isProcessing?: boolean;
  processingStartedAt?: Date | null;
}

// Check if user exists and is valid
const validateUser = async (userId: string): Promise<boolean> => {
  try {
    const user = await User.findById(userId).select('_id isProcessing').lean() as UserDocument | null;
    
    if (!user) {
      return false;
    }
    
    // Check if user is already processing (prevent concurrent operations)
    if (user.isProcessing) {
      throw new ApiError('User has another operation in progress. Please wait and try again.', 409, 'OPERATION_IN_PROGRESS');
    }
    
    return true;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Failed to validate user', 500, 'USER_VALIDATION_ERROR');
  }
};

// Check for duplicate images
const checkDuplicateImage = async (userId: string, originalImageUrl: string): Promise<boolean> => {
  try {
    const existingImage = await GeneratedImage.findOne({
      userId: new mongoose.Types.ObjectId(userId),
      url: originalImageUrl
    }).select('_id').lean() as { _id: string } | null;
    
    return !!existingImage;
  } catch (error) {
    logger.error('Error checking for duplicate image', error, { userId, originalImageUrl });
    // Don't throw error here, just log it and continue
    return false;
  }
};

// Validate ObjectId
const isValidObjectId = (id: string): boolean => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Main POST handler
export async function POST(request: NextRequest) {
  const requestId = generateRequestId();
  const startTime = Date.now();
  
  // Extract request metadata
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const ip = request.headers.get('x-forwarded-for') || 
            request.headers.get('x-real-ip') || 
            'unknown';
  
  const logContext: Partial<LogContext> = {
    requestId,
    userAgent,
    ip,
  };
  
  logger.info('Image save request started', logContext);
  
  try {
    // Ensure database connection
    await dbConnect();
    
    // Parse and validate request body
    let body;
    try {
      body = await request.json();
    } catch (error) {
      throw new ValidationError('Invalid JSON in request body');
    }
    
    const validatedData = validateAndSanitizeInput(body);
    const { uploadedImgUrl, gptData } = validatedData;
    const { originalImageUrl, compressedImageUrl } = uploadedImgUrl;
    
    // Get user session
    const nextAuthSession = await getServerSession(authOptions);
    const userId = nextAuthSession?.user?.id;
    
    if (!userId) {
      throw new AuthenticationError('Authentication required. Please log in.');
    }
    
    // Validate userId format
    if (!isValidObjectId(userId)) {
      throw new AuthenticationError('Invalid user session');
    }
    
    logContext.userId = userId;
    
    // Rate limiting
    const rateLimitResult = checkRateLimit(userId);
    if (!rateLimitResult.allowed) {
      logger.warn('Rate limit exceeded', {
        ...logContext,
        remainingRequests: rateLimitResult.remainingRequests,
        resetTime: new Date(rateLimitResult.resetTime).toISOString()
      });
      
      const response = NextResponse.json(
        {
          message: "Rate limit exceeded. Please try again later.",
          success: false,
          error: "RATE_LIMIT_EXCEEDED",
          resetTime: rateLimitResult.resetTime
        },
        { status: 429 }
      );
      
      // Add rate limit headers
      response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX_REQUESTS.toString());
      response.headers.set('X-RateLimit-Remaining', '0');
      response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
      
      return response;
    }
    
    // Validate user exists and is not processing
    const isUserValid = await validateUser(userId);
    if (!isUserValid) {
      throw new AuthenticationError('User not found or invalid');
    }
    
    // Check for duplicate image
    const isDuplicate = await checkDuplicateImage(userId, originalImageUrl);
    if (isDuplicate) {
      logger.warn('Duplicate image upload attempt', {
        ...logContext,
        originalImageUrl
      });
      
      return NextResponse.json(
        {
          message: "This image has already been saved to your account.",
          success: false,
          error: "DUPLICATE_IMAGE"
        },
        { status: 409 }
      );
    }
    
    // Set user as processing to prevent concurrent operations
    await User.findByIdAndUpdate(
      userId,
      { 
        isProcessing: true,
        processingStartedAt: new Date()
      },
      { new: true }
    ) as UserDocument | null;
    
    try {
      // Create and save new image document
      const newImageData = {
        userId: new mongoose.Types.ObjectId(userId),
        url: originalImageUrl,
        compressedUrl: compressedImageUrl || undefined,
        videoTitle: gptData.videoTitle || undefined,
        isTextOnThumbnail: gptData.includeText?.toString() || undefined,
        textOnThumbnail: gptData.textOnThumbnail || undefined,
        includePerson: gptData.includePerson?.toString() || undefined,
        style: gptData.style || undefined,
        aspectRatio: gptData.aspectRatio || undefined,
        customInstruction: gptData.customInstruction || undefined,
        modelVersion: gptData.modelVersion || "V1",
        isPrivate: false,
        showInExplore: false,
      };
      
      // Remove undefined values
      Object.keys(newImageData).forEach(key => {
        if (newImageData[key as keyof typeof newImageData] === undefined) {
          delete newImageData[key as keyof typeof newImageData];
        }
      });
      
      const newImage = new GeneratedImage(newImageData);
      const savedImage = await newImage.save();
      
      // Clear processing flag
      await User.findByIdAndUpdate(userId, { 
        isProcessing: false,
        processingStartedAt: null
      }, { new: true }) as UserDocument | null;
      
      const processingTime = Date.now() - startTime;
      
      logger.info('Image saved successfully', {
        ...logContext,
        imageId: savedImage._id.toString(),
        processingTime,
        hasCompressedUrl: !!compressedImageUrl
      });
      
      const response = NextResponse.json(
        {
          message: "Image saved successfully.",
          success: true,
          data: {
            imageId: savedImage._id.toString(),
            processingTime
          }
        },
        { status: 201 }
      );
      
      // Add rate limit headers
      response.headers.set('X-RateLimit-Limit', RATE_LIMIT_MAX_REQUESTS.toString());
      response.headers.set('X-RateLimit-Remaining', rateLimitResult.remainingRequests.toString());
      response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
      
      return response;
      
    } catch (saveError) {
      // Clear processing flag on error
      await User.findByIdAndUpdate(userId, { 
        isProcessing: false,
        processingStartedAt: null
      }, { new: true }).catch(updateError => {
        logger.error('Failed to clear processing flag', updateError, logContext);
      }) as UserDocument | null;
      
      throw saveError;
    }
    
  } catch (error: unknown) {
    const processingTime = Date.now() - startTime;
    
    logger.error('Image save request failed', error, {
      ...logContext,
      processingTime
    });
    
    // Handle specific error types
    if (error instanceof ValidationError) {
      return NextResponse.json(
        {
          message: error.message,
          success: false,
          error: error.code,
          field: error.field
        },
        { status: error.statusCode }
      );
    }
    
    if (error instanceof AuthenticationError) {
      return NextResponse.json(
        {
          message: error.message,
          success: false,
          error: error.code
        },
        { status: error.statusCode }
      );
    }
    
    if (error instanceof ApiError) {
      return NextResponse.json(
        {
          message: error.message,
          success: false,
          error: error.code
        },
        { status: error.statusCode }
      );
    }
    
    // Handle mongoose validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json(
        {
          message: "Data validation failed",
          success: false,
          error: "VALIDATION_ERROR",
          details: error.message
        },
        { status: 400 }
      );
    }
    
    // Generic error response (don't expose internal details)
    return NextResponse.json(
      {
        message: "An unexpected error occurred while saving the image.",
        success: false,
        error: "INTERNAL_ERROR"
      },
      { status: 500 }
    );
  }
}