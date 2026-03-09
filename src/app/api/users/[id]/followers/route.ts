import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Follow from '@/models/Follow';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await dbConnect();
        const { id } = await params;

        // Find documents where following_id is the user
        const followers = await Follow.find({ following_id: id })
            .populate('follower_id', 'username display_name profile_image_url level badges')
            .sort({ createdAt: -1 });

        return NextResponse.json({ followers: followers.map(f => f.follower_id) }, { status: 200 });
    } catch (error: any) {
        console.error('Fetch Followers Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
