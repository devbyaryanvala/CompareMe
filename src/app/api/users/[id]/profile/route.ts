import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Badge from '@/models/Badge';

// GET: View any user's public profile by ID
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        const user = await User.findById(id)
            .populate('badges.badge', 'name description icon rarity')
            .select('-password -blocked_users -email');

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const allBadges = await Badge.find().sort({ createdAt: 1 });

        return NextResponse.json({ user, allBadges }, { status: 200 });
    } catch (error) {
        console.error('Public Profile GET error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
