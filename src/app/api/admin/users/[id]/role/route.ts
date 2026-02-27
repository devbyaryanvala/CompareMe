import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: targetUserId } = await params;
        const { role } = await req.json();

        if (!['user', 'admin'].includes(role)) {
            return NextResponse.json({ error: 'Invalid role provided' }, { status: 400 });
        }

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

        const userToUpdate = await User.findById(targetUserId);
        if (!userToUpdate) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Project the original superadmin
        if (userToUpdate.email === 'admin@user.com') {
            return NextResponse.json({ error: 'Cannot modify the original superadmin account.' }, { status: 403 });
        }

        userToUpdate.role = role;
        await userToUpdate.save();

        return NextResponse.json({ success: true, message: `User ${userToUpdate.username} role updated to ${role}.` }, { status: 200 });
    } catch (error) {
        console.error('Admin Role Update API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
