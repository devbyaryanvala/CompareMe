import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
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
            return NextResponse.json({ error: 'Unauthorized to reject this request' }, { status: 403 });
        }

        if (followReq.status !== 'pending') {
            return NextResponse.json({ error: 'Request is no longer pending' }, { status: 400 });
        }

        // 2. Reject Request
        followReq.status = 'rejected';
        await followReq.save();

        // Optional cleanup: hide the original notification
        await Notification.updateMany(
            { recipient: receiverId, type: 'FriendRequest', 'metadata.request_id': requestId },
            { $set: { read: true, 'metadata.request_status': 'rejected' } }
        );

        return NextResponse.json({ message: 'Request rejected' }, { status: 200 });

    } catch (error: any) {
        console.error('Reject Request Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
