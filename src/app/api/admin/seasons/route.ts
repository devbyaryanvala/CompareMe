import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Season from '@/models/Season';
import SeasonHistory from '@/models/SeasonHistory';

// PUT: Extend or shorten the current season
export async function PUT(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();
        const user = await User.findById(payload.userId);
        if (!user || user.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const { newEndDate } = body;

        if (!newEndDate) {
            return NextResponse.json({ error: 'New end date is required' }, { status: 400 });
        }

        const currentSeason = await Season.findOne({ isActive: true });
        if (!currentSeason) {
            return NextResponse.json({ error: 'No active season found' }, { status: 404 });
        }

        currentSeason.endDate = new Date(newEndDate);
        await currentSeason.save();

        return NextResponse.json({ message: 'Season updated successfully', season: currentSeason }, { status: 200 });
    } catch (error) {
        console.error('Update season error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

// POST: Force end current season and start a new one
export async function POST(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();
        const adminUser = await User.findById(payload.userId);
        if (!adminUser || adminUser.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const { newSeasonName, durationDays } = body;

        if (!newSeasonName || !durationDays) {
            return NextResponse.json({ error: 'New season name and duration are required' }, { status: 400 });
        }

        const currentSeason = await Season.findOne({ isActive: true });
        if (!currentSeason) {
            return NextResponse.json({ error: 'No active season found to end' }, { status: 404 });
        }

        // 1. Snapshot ALL users into SeasonHistory for this departing season
        const allUsers = await User.find({ xp: { $gt: 0 } }).select('_id xp level rank tier').lean();

        if (allUsers.length > 0) {
            const historyRecords = allUsers.map(user => ({
                user: user._id,
                season: currentSeason._id,
                finalXp: user.xp,
                finalRank: user.rank || 0,
                finalTier: user.tier || 'Bronze'
            }));
            await SeasonHistory.insertMany(historyRecords);
        }

        // 2. Mark current season as inactive
        currentSeason.isActive = false;
        currentSeason.endDate = new Date(); // It ends NOW
        await currentSeason.save();

        // 3. Reset all user XP, Levels, and Ranks
        await User.updateMany({}, {
            $set: {
                xp: 0,
                level: 1,
                rank: 0,
                tier: 'Bronze'
            }
        });

        // 4. Create the new Season
        const newEndDate = new Date();
        newEndDate.setDate(newEndDate.getDate() + parseInt(durationDays));

        const nextSeasonNumber = currentSeason.number + 1;

        const newSeason = await Season.create({
            name: newSeasonName,
            number: nextSeasonNumber,
            startDate: new Date(),
            endDate: newEndDate,
            isActive: true
        });

        return NextResponse.json({
            message: 'Season forced ended. Ranks reset and new season started.',
            newSeason
        }, { status: 201 });

    } catch (error) {
        console.error('Force end season error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
