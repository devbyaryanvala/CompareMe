import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SeasonHistory from '@/models/SeasonHistory';

export async function GET() {
    try {
        await dbConnect();

        const history = await SeasonHistory.find()
            .populate('season', 'name number endDate')
            .populate('user', 'username display_name profile_image_url')
            .sort({ createdAt: -1, finalRank: 1 })
            .limit(100)
            .lean();

        return NextResponse.json({ history }, { status: 200 });
    } catch (error) {
        console.error('Season history GET error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
