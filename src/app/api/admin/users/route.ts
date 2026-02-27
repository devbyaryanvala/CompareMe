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

        // Verify Admin Role
        const currentUser = await User.findById(payload.userId);
        if (!currentUser || currentUser.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
        }

        // Fetch all users, sorted by creation date descending
        const users = await User.find({})
            .select('username email display_name role status xp level createdAt profile_image_url')
            .sort({ createdAt: -1 })
            .lean(); // Use lean for faster execution since we only read data

        return NextResponse.json({ users }, { status: 200 });
    } catch (error) {
        console.error('Admin Users API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
