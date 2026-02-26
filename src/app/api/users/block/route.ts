import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';

export async function POST(req: Request) {
    try {
        await dbConnect();

        // 1. Verify Authentication
        const cookieHeader = req.headers.get('cookie') || '';
        const tokenMatch = cookieHeader.match(/token=([^;]+)/);
        const token = tokenMatch ? tokenMatch[1] : null;

        if (!token) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);
        if (!payload) {
            return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });
        }
        const blockerId = payload.userId as string;

        // 2. Get the target user ID from the request
        const { targetUserId } = await req.json();

        if (!targetUserId) {
            return NextResponse.json({ success: false, error: 'Target user ID is required' }, { status: 400 });
        }

        if (blockerId === targetUserId) {
            return NextResponse.json({ success: false, error: 'You cannot block yourself' }, { status: 400 });
        }

        // 3. Update the user document to add the blocked user
        const result = await User.findByIdAndUpdate(
            blockerId,
            { $addToSet: { blocked_users: targetUserId } }, // $addToSet prevents duplicates
            { new: true }
        );

        if (!result) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'User blocked successfully' }, { status: 200 });

    } catch (error: any) {
        console.error('Error blocking user:', error);
        return NextResponse.json({ success: false, error: 'Server error occurred while blocking user' }, { status: 500 });
    }
}
