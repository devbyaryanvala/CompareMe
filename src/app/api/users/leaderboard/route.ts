import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        // Fetch top 100 users sorted by XP, excluding admins
        const users = await User.find({ role: { $ne: 'admin' } })
            .sort({ xp: -1 })
            .limit(100)
            .select('username display_name profile_image_url xp level')
            .lean();

        const getTier = (rank: number) => {
            if (rank <= 3) return 'Quantum'; // Top 3
            if (rank <= 10) return 'Neon';    // 4-10
            if (rank <= 30) return 'Gold';    // 11-30
            if (rank <= 60) return 'Silver';  // 31-60
            return 'Bronze';                  // 61+
        };

        const leaderboard = users.map((user, index) => ({
            ...user,
            rank: index + 1,
            tier: getTier(index + 1)
        }));

        return NextResponse.json({ leaderboard }, { status: 200 });
    } catch (error) {
        console.error('Leaderboard API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
