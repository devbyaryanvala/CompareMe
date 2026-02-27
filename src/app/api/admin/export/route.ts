import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';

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

        // Fetch all data
        const users = await User.find({}).select('-password').lean();
        const comparisons = await Comparison.find({}).lean();

        // Create a structured backup payload
        const backupData = {
            timestamp: new Date().toISOString(),
            stats: {
                totalUsers: users.length,
                totalComparisons: comparisons.length,
            },
            data: {
                users,
                comparisons
            }
        };

        // Return as a downloadable JSON file
        return new NextResponse(JSON.stringify(backupData, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': `attachment; filename="rateme_export_${new Date().toISOString().split('T')[0]}.json"`,
            }
        });
    } catch (error) {
        console.error('Data export error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
