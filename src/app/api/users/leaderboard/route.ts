import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(req: NextRequest) {
    try {
        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        // Fetch top 50 users sorted by XP, excluding admins
        const leaderboard = await User.find({ role: { $ne: 'admin' } })
            .sort({ xp: -1 })
            .limit(50)
            .select('username display_name profile_image_url xp level');

        return NextResponse.json({ leaderboard }, { status: 200 });
    } catch (error) {
        console.error('Leaderboard API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
