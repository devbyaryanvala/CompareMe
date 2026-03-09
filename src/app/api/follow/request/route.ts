import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Follow from '@/models/Follow';
import FollowRequest from '@/models/FollowRequest';
import Notification from '@/models/Notification';

export async function POST(req: NextRequest) {
    try {
        await dbConnect();

        // 1. Authenticate
        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const senderId = decoded.userId;

        const { receiverId } = await req.json();

        if (!receiverId) {
            return NextResponse.json({ error: 'Receiver ID is required' }, { status: 400 });
        }

        if (senderId === receiverId) {
            return NextResponse.json({ error: 'You cannot follow yourself' }, { status: 400 });
        }

        // 2. Fetch Users
        const sender = await User.findById(senderId);
        const receiver = await User.findById(receiverId);

        if (!receiver || receiver.status !== 'active') {
            return NextResponse.json({ error: 'User not found or unavailable' }, { status: 404 });
        }

        if (receiver.blocked_users?.includes(senderId) || sender.blocked_users?.includes(receiverId)) {
            return NextResponse.json({ error: 'Cannot follow this user' }, { status: 403 });
        }

        // 3. Check if already following
        const existingFollow = await Follow.findOne({ follower_id: senderId, following_id: receiverId });
        if (existingFollow) {
            return NextResponse.json({ error: 'Already following this user' }, { status: 400 });
        }

        // 4. Handle based on receiver's account privacy
        if (receiver.account_privacy === 'private') {
            // Create pending Follow Request
            const existingReq = await FollowRequest.findOne({ sender_id: senderId, receiver_id: receiverId, status: 'pending' });
            if (existingReq) {
                return NextResponse.json({ error: 'Follow request already sent' }, { status: 400 });
            }

            const request = await FollowRequest.create({
                sender_id: senderId,
                receiver_id: receiverId,
                status: 'pending'
            });

            // Notify Receiver
            await Notification.create({
                recipient: receiverId,
                type: 'FriendRequest',
                title: 'New Follow Request',
                message: 'Someone wants to follow you.',
                metadata: {
                    sender_id: senderId,
                    request_id: request._id
                }
            });

            return NextResponse.json({ message: 'Follow request sent', status: 'requested' }, { status: 200 });

        } else {
            // Public account - Follow instantly
            await Follow.create({
                follower_id: senderId,
                following_id: receiverId
            });

            // Update Counts
            await User.findByIdAndUpdate(senderId, { $inc: { following_count: 1 } });
            await User.findByIdAndUpdate(receiverId, { $inc: { followers_count: 1 } });

            // Notify Receiver
            await Notification.create({
                recipient: receiverId,
                type: 'SystemMessage',
                title: 'New Follower',
                message: 'You have a new follower.',
                metadata: {
                    follower_id: senderId
                }
            });

            return NextResponse.json({ message: 'Successfully followed', status: 'following' }, { status: 200 });
        }

    } catch (error: any) {
        console.error('Follow Request Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
