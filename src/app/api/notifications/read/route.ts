import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Notification from '@/models/Notification';

export async function POST(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        await Notification.updateMany(
            { recipient: payload.userId, read: false },
            { $set: { read: true } }
        );

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (error) {
        console.error('Notifications read error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
