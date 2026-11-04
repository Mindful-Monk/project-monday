import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/dbConnect/dbConnect";
import User from "@/models/user.model";
import { authOptions } from "../../auth/[...nextauth]/options";
import { ThumbnailProject, ProjectEntry } from '@/models/thumbnailProject.model';
import { deleteAccountUploads } from '@/lib/uploadService';
import { assertRequestOrigin } from '@/lib/requestOrigin';
import { RequestBodyError } from '@/lib/requestBody';

export async function DELETE(req: NextRequest) {
  try {
    // Get authenticated user session with correct parameters for App Router
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
          success: false,
        },
        { status: 401 }
      );
    }
    
    assertRequestOrigin(req);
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
    
    // NextAuth uses secure prefixes in HTTPS and may split a large session cookie.
    const cookieNames = new Set([
      'next-auth.session-token', 'next-auth.callback-url', 'next-auth.csrf-token',
      '__Secure-next-auth.session-token', '__Secure-next-auth.callback-url', '__Host-next-auth.csrf-token',
    ]);
    for (const cookie of req.cookies.getAll()) {
      if ([...cookieNames].some(name => cookie.name.startsWith(`${name}.`))) cookieNames.add(cookie.name);
    }
    for (const name of cookieNames) response.cookies.set(name, '', {
      maxAge: 0, path: '/', httpOnly: true, sameSite: 'lax',
      secure: name.startsWith('__Secure-') || name.startsWith('__Host-'),
    });

    return response;
    
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ success: false, message: error.message }, { status: error.status });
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
