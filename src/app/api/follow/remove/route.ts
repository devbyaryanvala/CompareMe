import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import Follow from '@/models/Follow';
import User from '@/models/User';

export async function POST(req: NextRequest) {
    try {
        await dbConnect();

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const userId = decoded.userId;

        const { followerId } = await req.json();

        if (!followerId) {
            return NextResponse.json({ error: 'Follower ID is required' }, { status: 400 });
        }

        const removed = await Follow.findOneAndDelete({ follower_id: followerId, following_id: userId });

        if (removed) {
            // Update counts
            await User.findByIdAndUpdate(userId, { $inc: { followers_count: -1 } });
            await User.findByIdAndUpdate(followerId, { $inc: { following_count: -1 } });
        }

        return NextResponse.json({ message: 'Follower removed successfully' }, { status: 200 });

    } catch (error: any) {
        console.error('Remove Follower Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
