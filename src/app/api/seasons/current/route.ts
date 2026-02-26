import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Season from '@/models/Season';

export async function GET() {
    try {
        await dbConnect();

        let currentSeason = await Season.findOne({ isActive: true });

        // If no active season, create a default one for the MVP
        if (!currentSeason) {
            const endDate = new Date();
            endDate.setDate(endDate.getDate() + 30); // 30 days from now

            currentSeason = await Season.create({
                name: 'Season 1: Neon Genesis',
                number: 1,
                startDate: new Date(),
                endDate: endDate,
                isActive: true
            });
        }

        return NextResponse.json({ season: currentSeason }, { status: 200 });
    } catch (error) {
        console.error('Season current GET error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
