import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

        // Prevent self-deletion directly from Admin Panel (to avoid accidental lockouts)
        if (currentUser._id.toString() === targetUserId) {
            return NextResponse.json({ error: 'Cannot delete your own admin account from here.' }, { status: 400 });
        }

        const userToDelete = await User.findById(targetUserId);
        if (!userToDelete) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        if (userToDelete.email === 'admin@user.com') {
            return NextResponse.json({ error: 'The Superadmin cannot be deleted.' }, { status: 403 });
        }

        // Step 1: Delete all Comparison documents referencing this user
        // They could be the rater, user1, or user2
        await Comparison.deleteMany({
            $or: [
                { rater_id: targetUserId },
                { user1_id: targetUserId },
                { user2_id: targetUserId }
            ]
        });

        // Step 2: Delete the user document
        await User.findByIdAndDelete(targetUserId);

        return NextResponse.json({ success: true, message: `User ${userToDelete.username} and associated data successfully deleted.` }, { status: 200 });
    } catch (error) {
        console.error('Admin User Deletion API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
