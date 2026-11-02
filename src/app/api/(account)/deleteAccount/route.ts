import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import { authOptions } from "../../auth/[...nextauth]/options";
import { ThumbnailProject, ProjectEntry } from '@/models/thumbnailProject.model';
import { deleteAccountUploads } from '@/lib/uploadService';

export async function DELETE(req: NextRequest) {
  try {
    // Get authenticated user session with correct parameters for App Router
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
          success: false,
        },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    
    // Connect to MongoDB
    await dbConnect();
    await deleteAccountUploads(userId);
    
    // Delete user data
    const deletedUser = await User.findOneAndDelete({ _id: userId });
    
    if (!deletedUser) {
      return NextResponse.json(
        {
          message: "User not found.",
          success: false
        },
        { status: 404 }
      );
    }
    
    await Promise.all([ThumbnailProject.deleteMany({ userId }), ProjectEntry.deleteMany({ userId })]);
    // Optional: Delete related data like posts, comments, etc.
    // Uncomment and modify as needed for your app
    // await SomeModel.deleteMany({ userId: userId });
    
    // Create response
    const response = NextResponse.json(
      {
        message: 'Account successfully deleted.',
        success: true
      },
      { status: 200 }
    );
    
    // Properly clear authentication cookies
    response.cookies.set('next-auth.session-token', '', { 
      maxAge: 0,
      path: '/',
      httpOnly: true,
      sameSite: 'lax'
    });
    
    response.cookies.set('next-auth.callback-url', '', {
      maxAge: 0,
      path: '/',
      httpOnly: true,
      sameSite: 'lax'
    });
    
    response.cookies.set('next-auth.csrf-token', '', {
      maxAge: 0,
      path: '/',
      httpOnly: true,
      sameSite: 'lax'
    });
    
    return response;
    
  } catch (error) {
    console.error("Error deleting account:", error);
    return NextResponse.json(
      {
        message: "Failed to delete account",
        success: false
      },
      { status: 500 }
    );
  }
}
