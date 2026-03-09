import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Follow from '@/models/Follow';
import FollowRequest from '@/models/FollowRequest';

export async function POST(req: NextRequest) {
    try {
        await dbConnect();

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const followerId = decoded.userId;

        const { targetId } = await req.json();

        if (!targetId) {
            return NextResponse.json({ error: 'Target ID is required' }, { status: 400 });
        }

        // 1. Try to delete Follow Request first (Cancel request scenario)
        const deletedReq = await FollowRequest.findOneAndDelete({
            sender_id: followerId,
            receiver_id: targetId,
            status: 'pending'
        });

        if (deletedReq) {
            return NextResponse.json({ message: 'Follow request cancelled' }, { status: 200 });
        }

        // 2. Find and Remove Follow
        const deletedFollow = await Follow.findOneAndDelete({
            follower_id: followerId,
            following_id: targetId
        });

        if (!deletedFollow) {
            return NextResponse.json({ error: 'You are not following this user' }, { status: 400 });
        }

        // 3. Decrement Counts
        await User.findByIdAndUpdate(followerId, { $inc: { following_count: -1 } });
        await User.findByIdAndUpdate(targetId, { $inc: { followers_count: -1 } });

        // Note: We don't necessarily delete the conversation.
        // The /api/messages/send logic handles locking the chat since they are no longer mutuals!

        return NextResponse.json({ message: 'Unfollowed successfully' }, { status: 200 });

    } catch (error: any) {
        console.error('Unfollow Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
