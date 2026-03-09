import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Follow from '@/models/Follow';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await dbConnect();
        const { id } = await params;

        // Find documents where follower_id is the user
        const following = await Follow.find({ follower_id: id })
            .populate('following_id', 'username display_name profile_image_url level badges')
            .sort({ createdAt: -1 });

        return NextResponse.json({ following: following.map(f => f.following_id) }, { status: 200 });
    } catch (error: any) {
        console.error('Fetch Following Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
