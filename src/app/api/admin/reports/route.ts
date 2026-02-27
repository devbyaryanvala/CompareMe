import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Report from '@/models/Report';

export async function GET(req: NextRequest) {
    try {
        await dbConnect();
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload || payload.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const reports = await Report.find()
            .populate('reporter', 'username profile_image_url')
            .populate('reportedUser', 'username profile_image_url')
            .sort({ createdAt: -1 });

        return NextResponse.json({ reports }, { status: 200 });
    } catch (error) {
        console.error('Admin Reports API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
