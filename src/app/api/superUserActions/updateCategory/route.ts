import dbConnect from '@/dbConnect/dbConnect';
import GeneratedImage from '@/models/generatedImage.model';
import { NextRequest, NextResponse } from 'next/server';
import { authOptions } from '../../auth/[...nextauth]/options';
import { getServerSession } from 'next-auth';

const allowedCategories = [
    'gaming',
    'vlogs',
    'comedy',
    'fitness',
    'education',
    'travel',
    'sports',
    'science',
    'tutorials',
    'business',
    'finance',
    'documentary',
    'more'
];

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);
    // console.log("This is user: ", session?.user);
    const user = session?.user;
    
    if (!user || !user.isSuperUser) {
        return NextResponse.json(
            {
                success: false,
                message: 'Forbidden – Not a superuser'
            },
            { status: 403 }
        );
    }

    const { imageId, categories } = await req.json();

    if (!imageId || !Array.isArray(categories)) {
        return NextResponse.json(
            {
                success: false,
                message: 'Invalid request data - imageId and categories array required'
            },
            { status: 400 }
        );
    }

    // Validate that all categories are allowed
    // const invalidCategories = categories.filter(cat => !allowedCategories.includes(cat));
    // if (invalidCategories.length > 0) {
    //     return NextResponse.json(
    //         {
    //             success: false,
    //             message: `Invalid categories: ${invalidCategories.join(', ')}`
    //         },
    //         { status: 400 }
    //     );
    // }

    try {
        await dbConnect();

        const updated = await GeneratedImage.findByIdAndUpdate(
            imageId,
            { category: categories },
            { new: true }
        );

        if (!updated) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Image not found'
                },
                { status: 404 }
            );
        }
        // console.log("Category Updated Successfully!")
        return NextResponse.json(
            {
                success: true,
                message: 'Categories updated successfully',
                updated: {
                    _id: updated._id,
                    categories: updated.categories
                }
            },
            { status: 200 }
        );

    } catch (error) {
        console.error('Error in updateCategories API:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Internal Server Error'
            },
            { status: 500 }
        );
    }
}