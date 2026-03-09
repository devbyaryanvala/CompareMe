import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import Conversation from '@/models/Conversation';
import Follow from '@/models/Follow';
import User from '@/models/User';

export async function GET(req: NextRequest) {
    try {
        await dbConnect();

        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const userId = decoded.userId;

        // 1. Fetch conversations
        const conversations = await Conversation.find({ participants: userId })
            .populate('participants', 'username display_name profile_image_url')
            .lean();

        const existingPartnerIds = new Set();

        // 2. Format response heavily for frontend inbox view
        const formattedConversations = conversations.map(conv => {
            // Filter out the current user to get the "other person"
            const otherParticipantList = conv.participants.filter((p: any) => p._id.toString() !== userId);
            const otherUser = otherParticipantList.length > 0 ? otherParticipantList[0] : conv.participants[0];

            existingPartnerIds.add(otherUser._id.toString());

            // Pull unread count from the Map for this specific user
            let count = 0;
            if (conv.unread_counts && (conv.unread_counts as any)[userId]) {
                count = (conv.unread_counts as any)[userId];
            }

            return {
                _id: conv._id,
                partner: otherUser,
                last_message: conv.last_message,
                last_message_at: conv.last_message_at,
                unread_count: count
            };
        });

        // 3. Fetch Mutual Followers to append to inbox automatically
        const followers = await Follow.find({ following_id: userId }).select('follower_id').lean();
        const followerIds = new Set(followers.map(f => f.follower_id.toString()));

        const following = await Follow.find({ follower_id: userId })
            .populate('following_id', 'username display_name profile_image_url')
            .lean();

        // Mutuals: Where follower we follow ALSO follows us back
        const mutuals = following.filter(f => followerIds.has(f.following_id._id.toString()));

        for (const mutual of mutuals) {
            const partner = mutual.following_id as any;
            if (!existingPartnerIds.has(partner._id.toString())) {
                formattedConversations.push({
                    _id: `mock_${partner._id}`,
                    partner: partner,
                    last_message: '',
                    last_message_at: mutual.createdAt || new Date(),
                    unread_count: 0
                });
            }
        }

        // 4. Sort all by last_message_at descending
        formattedConversations.sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime());

        return NextResponse.json({ conversations: formattedConversations }, { status: 200 });

    } catch (error: any) {
        console.error('Fetch Conversations Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
