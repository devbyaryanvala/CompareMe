import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';
import Follow from '@/models/Follow';
import FollowRequest from '@/models/FollowRequest';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';
import Notification from '@/models/Notification';
import Rating from '@/models/Rating';
import Report from '@/models/Report';
import SeasonHistory from '@/models/SeasonHistory';

export async function DELETE(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        // Verify Admin Role
        const currentUser = await User.findById(payload.userId);
        if (!currentUser || currentUser.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
        }

        // Delete all relational data
        await Comparison.deleteMany({});
        await Follow.deleteMany({});
        await FollowRequest.deleteMany({});
        await Conversation.deleteMany({});
        await Message.deleteMany({});
        await Notification.deleteMany({});
        await Rating.deleteMany({});
        await Report.deleteMany({});
        await SeasonHistory.deleteMany({});

        // Reset all user XP, Level, and follower counts
        await User.updateMany(
            { role: { $ne: 'admin' } },
            { $set: { xp: 0, level: 1, followers_count: 0, following_count: 0 } }
        );

        return NextResponse.json(
            { success: true, message: `Successfully wiped all app data and reset player stats.` },
            { status: 200 }
        );
    } catch (error) {
        console.error('Data wipe error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
