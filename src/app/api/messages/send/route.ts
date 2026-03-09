import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Follow from '@/models/Follow';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';

export async function POST(req: NextRequest) {
    try {
        await dbConnect();

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const senderId = decoded.userId;

        const { receiverId, content, type = 'text', conversationId } = await req.json();

        if (!receiverId || !content) {
            return NextResponse.json({ error: 'Receiver ID and content are required' }, { status: 400 });
        }

        // 1. Check Block Status
        const [sender, receiver] = await Promise.all([
            User.findById(senderId),
            User.findById(receiverId)
        ]);

        if (!receiver) {
            return NextResponse.json({ error: 'Receiver not found' }, { status: 404 });
        }

        if (sender.blocked_users?.includes(receiverId) || receiver.blocked_users?.includes(senderId)) {
            return NextResponse.json({ error: 'Messaging blocked by user settings' }, { status: 403 });
        }

        // 2. CRITICAL SECURITY CHECK: Mutual Follow
        // Check if A follows B
        const senderFollowsReceiver = await Follow.exists({ follower_id: senderId, following_id: receiverId });

        // Check if B follows A
        const receiverFollowsSender = await Follow.exists({ follower_id: receiverId, following_id: senderId });

        if (!senderFollowsReceiver || !receiverFollowsSender) {
            return NextResponse.json({
                error: 'Mutual follow required',
                message: 'You can only message users who follow you back.',
                locked: true
            }, { status: 403 });
        }

        // 3. Find or Create Conversation
        let conversation;
        if (conversationId && !conversationId.startsWith('mock_')) {
            conversation = await Conversation.findById(conversationId);
        } else {
            conversation = await Conversation.findOne({
                participants: { $all: [senderId, receiverId], $size: 2 }
            });
        }

        if (!conversation) {
            conversation = await Conversation.create({
                participants: [senderId, receiverId],
                last_message: '',
                unread_counts: new Map([[senderId, 0], [receiverId, 0]])
            });
        }

        // 4. Save Message
        const message = await Message.create({
            conversation_id: conversation._id,
            sender_id: senderId,
            content,
            type,
            read_by: [senderId]
        });

        // 5. Update Conversation
        let unreads = conversation.unread_counts || new Map();
        unreads.set(receiverId, (unreads.get(receiverId) || 0) + 1);

        conversation.last_message = type === 'image' ? 'Sent an image' : content;
        conversation.last_message_at = message.createdAt;
        conversation.unread_counts = unreads;
        await conversation.save();

        return NextResponse.json({ message: 'Sent', data: message }, { status: 200 });

    } catch (error: any) {
        console.error('Send Message Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
