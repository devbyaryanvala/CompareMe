import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: targetUserId } = await params;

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

        // Fetch last 50 comparisons involving this specific user
        const activity = await Comparison.find({
            $or: [
                { rater_id: targetUserId },
                { user1_id: targetUserId },
                { user2_id: targetUserId }
            ]
        })
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('rater_id', 'username displayName email')
            .populate('user1_id', 'username displayName email')
            .populate('user2_id', 'username displayName email')
            .populate('winner_id', 'username displayName email')
            .lean();

        return NextResponse.json({ activity }, { status: 200 });
    } catch (error) {
        console.error('Admin User Activity API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
