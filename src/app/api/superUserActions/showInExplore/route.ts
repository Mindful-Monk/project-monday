// /pages/api/toggle-explore-image.ts

import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { getSession } from 'next-auth/react';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '../../auth/[...nextauth]/options';
import { getServerSession } from 'next-auth';

export async function POST(req: NextRequest, res: NextResponse) {

  const session =  await getServerSession(authOptions)
  console.log("This is user: ", session?.user)
  const user = session?.user
  if (!user || !user.isSuperUser) {
    return NextResponse.json(
        {success:false,
            message: 'Forbidden – Not a superuser'
        },
        {status:403}
    )
  }

  const { imageId, showInExplore } = await req.json();

  if (!imageId || typeof showInExplore !== 'boolean') {
    return NextResponse.json(
        {success:false,
            message: 'Invalid request data'
        },
        {status:400}
    )
  }

  try {
    await dbConnect();

    const updated = await GeneratedImage.findByIdAndUpdate(
        imageId,
      { showInExplore },
      { new: true }
    );

    if (!updated) {
        return NextResponse.json(
            {success:false,
                message: 'Image not found'
            },
            {status:404}
        )
    }

    return NextResponse.json(
        {success:true,
            message: 'Image updated successful',
            updated
        },
        {status:200}
    )

  } catch (error) {
    console.error('Error in toggle-show-in-explore-image API:', error);
    return NextResponse.json(
        {success:false,
            message: 'Internal Server Error'
        },
        {status:500}
    )
  }
}