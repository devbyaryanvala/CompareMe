import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Report from '@/models/Report';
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
        const reporterId = payload.userId as string;

        // 2. Parse request body
        const { reportedUserId, reason, context } = await req.json();

        if (!reportedUserId || !reason) {
            return NextResponse.json({ success: false, error: 'Reported user ID and reason are required' }, { status: 400 });
        }

        if (reporterId === reportedUserId) {
            return NextResponse.json({ success: false, error: 'You cannot report yourself' }, { status: 400 });
        }

        // 3. Create the report
        const newReport = await Report.create({
            reporter: reporterId,
            reportedUser: reportedUserId,
            reason,
            context: context || '',
            status: 'Pending'
        });

        return NextResponse.json({
            success: true,
            message: 'Report submitted successfully',
            reportId: newReport._id
        }, { status: 201 });

    } catch (error: any) {
        console.error('Error submitting report:', error);
        return NextResponse.json({ success: false, error: 'Server error occurred while submitting report' }, { status: 500 });
    }
}
