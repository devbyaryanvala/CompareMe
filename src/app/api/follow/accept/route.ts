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

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const receiverId = decoded.userId;

        const { requestId } = await req.json();

        if (!requestId) {
            return NextResponse.json({ error: 'Request ID is required' }, { status: 400 });
        }

        // 1. Verify Request
        const followReq = await FollowRequest.findById(requestId);
        if (!followReq) {
            return NextResponse.json({ error: 'Request not found' }, { status: 404 });
        }

        if (followReq.receiver_id.toString() !== receiverId) {
            return NextResponse.json({ error: 'Unauthorized to accept this request' }, { status: 403 });
        }

        if (followReq.status !== 'pending') {
            return NextResponse.json({ error: 'Request is no longer pending' }, { status: 400 });
        }

        // 2. Accept Request
        followReq.status = 'accepted';
        await followReq.save();

        // 3. Create Follow relationship
        await Follow.create({
            follower_id: followReq.sender_id,
            following_id: receiverId
        });

        // 4. Update counts
        await User.findByIdAndUpdate(followReq.sender_id, { $inc: { following_count: 1 } });
        await User.findByIdAndUpdate(receiverId, { $inc: { followers_count: 1 } });

        // 5. Notify Sender that request was accepted
        await Notification.create({
            recipient: followReq.sender_id,
            type: 'SystemMessage',
            title: 'Request Accepted',
            message: 'Your follow request was accepted.',
            metadata: {
                accepted_by: receiverId
            }
        });

        // Resolve original follow_request notification (optional cleanup to mark it read or hide it)
        await Notification.updateMany(
            { recipient: receiverId, type: 'FriendRequest', 'metadata.request_id': requestId },
            { $set: { read: true, 'metadata.request_status': 'accepted' } }
        );

        return NextResponse.json({ message: 'Request accepted' }, { status: 200 });

    } catch (error: any) {
        console.error('Accept Request Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
