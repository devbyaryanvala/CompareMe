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
        const user = await User.findById(payload.userId);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
        }

        const totalUsers = await User.countDocuments({});
        const totalComparisons = await Comparison.countDocuments({});

        // Calculate average comparisons per user
        const avgComparisonsPerUser = totalUsers > 0 ? (totalComparisons / totalUsers).toFixed(1) : 0;

        return NextResponse.json({
            stats: {
                totalUsers,
                totalComparisons,
                avgComparisonsPerUser
            }
        }, { status: 200 });
    } catch (error) {
        console.error('Admin Stats API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
