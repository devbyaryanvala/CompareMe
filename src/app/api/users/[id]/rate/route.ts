import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Rating from '@/models/Rating';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: targetId } = await params;

        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        if (payload.userId === targetId) {
            return NextResponse.json({ error: 'Cannot rate yourself' }, { status: 400 });
        }

        const { attractiveness, personality, intelligence, humor, vibe } = await req.json();

        // Basic validation
        const scores = [attractiveness, personality, intelligence, humor, vibe];
        if (scores.some(s => typeof s !== 'number' || s < 1 || s > 10)) {
            return NextResponse.json({ error: 'All scores must be between 1 and 10' }, { status: 400 });
        }

        await dbConnect();

        // Check if already rated explicitly
        const existingRating = await Rating.findOne({ rater_id: payload.userId, target_id: targetId });
        if (existingRating) {
            return NextResponse.json({ error: 'You have already rated this profile' }, { status: 409 });
        }

        // Create the rating
        await Rating.create({
            rater_id: payload.userId,
            target_id: targetId,
            attractiveness,
            personality,
            intelligence,
            humor,
            vibe
        });

        // Gamification Logic
        const totalScore = scores.reduce((a, b) => a + b, 0);
        const avgScore = totalScore / 5;

        let xpGained = 5; // Base XP for getting rated
        if (avgScore > 8) {
            xpGained += 3; // Bonus XP for high ratings!
        }

        // Atomic update for XP and Level to prevent race conditions
        await User.findByIdAndUpdate(targetId, [
            { $set: { xp: { $add: ["$xp", xpGained] } } },
            { $set: { level: { $add: [{ $floor: { $sqrt: { $divide: ["$xp", 10] } } }, 1] } } }
        ], { new: true, updatePipeline: true } as any);

        return NextResponse.json({ success: true, message: 'Rating submitted' }, { status: 200 });
    } catch (error: any) {
        console.error('Rating API error:', error);
        if (error.code === 11000) {
            // MongoDB duplicate key error (fallback)
            return NextResponse.json({ error: 'You have already rated this profile' }, { status: 409 });
        }
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
