import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import Follow from '@/models/Follow';
import FollowRequest from '@/models/FollowRequest';

export async function GET(req: NextRequest) {
    try {
        await dbConnect();

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const userId = decoded.userId;

        const url = new URL(req.url);
        const targetId = url.searchParams.get('targetId');

        if (!targetId) {
            return NextResponse.json({ error: 'targetId is required' }, { status: 400 });
        }

        if (userId === targetId) {
            return NextResponse.json({ status: 'self' }, { status: 200 });
        }

        // 1. Check if following
        const isFollowing = await Follow.exists({ follower_id: userId, following_id: targetId });
        if (isFollowing) {
            return NextResponse.json({ status: 'following' }, { status: 200 });
        }

        // 2. Check if requested
        const isRequested = await FollowRequest.exists({ sender_id: userId, receiver_id: targetId, status: 'pending' });
        if (isRequested) {
            return NextResponse.json({ status: 'requested' }, { status: 200 });
        }

        return NextResponse.json({ status: 'none' }, { status: 200 });

    } catch (error: any) {
        console.error('Follow Status Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
