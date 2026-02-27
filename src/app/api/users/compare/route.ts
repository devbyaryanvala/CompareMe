import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';
import Notification from '@/models/Notification';

const PARAMS = ['attractiveness', 'personality', 'intelligence', 'humor', 'vibe'] as const;

const PARAM_LABELS: Record<string, string> = {
    attractiveness: 'Looks',
    personality: 'Personality',
    intelligence: 'Brains',
    humor: 'Humor',
    vibe: 'Vibe',
};

export async function POST(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { user1_id, user2_id, ratings } = await req.json();

        if (payload.userId === user1_id || payload.userId === user2_id) {
            return NextResponse.json({ error: 'Cannot compare yourself' }, { status: 400 });
        }

        if (!user1_id || !user2_id || !ratings?.user1 || !ratings?.user2) {
            return NextResponse.json({ error: 'Missing required comparison data' }, { status: 400 });
        }

        // Validate ratings are 1-5 for each parameter for both users
        for (const param of PARAMS) {
            const r1 = ratings.user1[param];
            const r2 = ratings.user2[param];
            if (!Number.isInteger(r1) || r1 < 1 || r1 > 5 || !Number.isInteger(r2) || r2 < 1 || r2 > 5) {
                return NextResponse.json({ error: `Invalid rating for ${param}` }, { status: 400 });
            }
        }

        await dbConnect();

        const currentUser = await User.findById(payload.userId);
        if (!currentUser || currentUser.status === 'banned' || currentUser.status === 'suspended') {
            const response = NextResponse.json({ error: 'Account is not active' }, { status: 403 });
            response.cookies.delete('token');
            return response;
        }

        // Consistent ordering to check for duplicate comparisons
        const sortedIds = [user1_id, user2_id].sort();
        const isSwapped = sortedIds[0] !== user1_id;

        // Check if already compared
        const existingComparison = await Comparison.findOne({
            rater_id: payload.userId,
            user1_id: sortedIds[0],
            user2_id: sortedIds[1]
        });

        if (existingComparison) {
            return NextResponse.json({ error: 'You have already compared this pair' }, { status: 409 });
        }

        // Calculate totals
        let user1Total = 0;
        let user2Total = 0;
        for (const param of PARAMS) {
            user1Total += ratings.user1[param];
            user2Total += ratings.user2[param];
        }

        const winner_id = user1Total >= user2Total ? user1_id : user2_id;
        const loser_id = user1Total >= user2Total ? user2_id : user1_id;

        // Store ratings in sorted order
        const storedRatings = isSwapped
            ? { user1: ratings.user2, user2: ratings.user1 }
            : { user1: ratings.user1, user2: ratings.user2 };

        await Comparison.create({
            rater_id: payload.userId,
            user1_id: sortedIds[0],
            user2_id: sortedIds[1],
            ratings: storedRatings,
            winner_id
        });

        // Anonymous Notifications — one per user, mentioning highest-rated trait
        const user1Ratings = ratings.user1;
        const user2Ratings = ratings.user2;

        const getTopCategory = (r: Record<string, number>) => {
            let top: string = PARAMS[0];
            for (const p of PARAMS) {
                if (r[p] > r[top]) top = p;
            }
            return PARAM_LABELS[top] || top;
        };

        await Notification.insertMany([
            {
                recipient: user1_id,
                type: 'RatingReceived',
                title: 'New Rating Received!',
                message: `Someone thinks highly of your ${getTopCategory(user1Ratings)}!`,
                read: false
            },
            {
                recipient: user2_id,
                type: 'RatingReceived',
                title: 'New Rating Received!',
                message: `Someone thinks highly of your ${getTopCategory(user2Ratings)}!`,
                read: false
            }
        ]);

        // Gamification: XP based on average rating received
        const winnerAvg = (winner_id === user1_id ? user1Total : user2Total) / 5;
        const loserAvg = (loser_id === user1_id ? user1Total : user2Total) / 5;

        // Winner XP: base 10 + up to 15 bonus based on average rating
        let winnerXp = 10 + Math.round(winnerAvg * 3);
        // Loser XP: base 2 + small bonus based on their rating
        let loserXp = 2 + Math.round(loserAvg);

        // Atomic update for XP and Level to prevent race conditions
        await User.findByIdAndUpdate(winner_id, [
            { $set: { xp: { $add: ["$xp", winnerXp] } } },
            { $set: { level: { $add: [{ $floor: { $sqrt: { $divide: ["$xp", 10] } } }, 1] } } }
        ], { new: true, updatePipeline: true } as any);

        await User.findByIdAndUpdate(loser_id, [
            { $set: { xp: { $add: ["$xp", loserXp] } } },
            { $set: { level: { $add: [{ $floor: { $sqrt: { $divide: ["$xp", 10] } } }, 1] } } }
        ], { new: true, updatePipeline: true } as any);

        return NextResponse.json({ success: true, message: 'Ratings submitted', winner_id }, { status: 200 });
    } catch (error: any) {
        console.error('Comparison API error:', error);
        if (error.code === 11000) {
            return NextResponse.json({ error: 'You have already compared this pair' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
