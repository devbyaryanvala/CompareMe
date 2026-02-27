import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';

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

        // Delete all comparisons
        const result = await Comparison.deleteMany({});

        // Reset all user XP and Level back to default (except admins if desired, but here we reset all players)
        await User.updateMany(
            { role: { $ne: 'admin' } },
            { $set: { xp: 0, level: 1 } }
        );

        return NextResponse.json(
            { success: true, message: `Successfully wiped ${result.deletedCount} comparisons and reset player stats.` },
            { status: 200 }
        );
    } catch (error) {
        console.error('Data wipe error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
