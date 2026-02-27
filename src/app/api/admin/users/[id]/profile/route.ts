import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: targetUserId } = await params;
        const { action } = await req.json(); // e.g. { action: 'wipe' }

        if (action !== 'wipe') {
            return NextResponse.json({ error: 'Invalid action provided' }, { status: 400 });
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

        // Wipe the profile details
        userToUpdate.bio = '';
        userToUpdate.display_name = '';
        userToUpdate.profile_image_url = '';
        userToUpdate.location = '';

        await userToUpdate.save();

        return NextResponse.json({ success: true, message: `User profile wiped successfully.` }, { status: 200 });
    } catch (error) {
        console.error('Admin Profile Wipe API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
