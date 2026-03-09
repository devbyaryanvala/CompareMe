import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';

export async function GET(
    req: NextRequest,
    context: any // Using any to bypass strict Next.js 15+ type errors occasionally seen with params
) {
    try {
        await dbConnect();

        // Workaround for Next.js async params
        const params = await Promise.resolve(context.params);
        const conversationId = params.conversationId;

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const userId = decoded.userId;

        // If it's a mock conversation generated from a mutual follower list, there are no messages yet
        if (conversationId && conversationId.startsWith('mock_')) {
            return NextResponse.json({
                conversation_id: conversationId,
                participants: [userId, conversationId.replace('mock_', '')],
                messages: []
            }, { status: 200 });
        }

        // 1. Verify Conversation belongs to user
        const conversation = await Conversation.findOne({
            _id: conversationId,
            participants: userId
        });

        if (!conversation) {
            return NextResponse.json({ error: 'Conversation not found or unauthorized' }, { status: 404 });
        }

        // 2. Fetch Messages (paginated ideally, but doing limit 50 for simplicity)
        const url = new URL(req.url);
        const limit = parseInt(url.searchParams.get('limit') || '50', 10);

        const messages = await Message.find({ conversation_id: conversationId })
            .sort({ createdAt: -1 }) // Sort descending for fetch
            .limit(limit)
            .lean();

        // Return ordered chronologically for frontend
        messages.reverse();

        // 3. Clear unread counts for this user
        let unreadDict = conversation.unread_counts || new Map();
        if (unreadDict.get(userId) > 0) {
            unreadDict.set(userId, 0);
            conversation.unread_counts = unreadDict;
            await conversation.save();
        }

        return NextResponse.json({
            conversation_id: conversationId,
            participants: conversation.participants,
            messages
        }, { status: 200 });

    } catch (error: any) {
        console.error('Fetch Messages Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
