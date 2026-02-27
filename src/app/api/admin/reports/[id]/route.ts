import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Report from '@/models/Report';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        await dbConnect();
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload || payload.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const { status } = await req.json();

        if (!['Pending', 'Reviewed', 'Resolved', 'Dismissed'].includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        const { id } = await params;
        const report = await Report.findByIdAndUpdate(id, { status }, { new: true });
        if (!report) {
            return NextResponse.json({ error: 'Report not found' }, { status: 404 });
        }

        return NextResponse.json({ report }, { status: 200 });
    } catch (error) {
        console.error('Admin Reports Update API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
