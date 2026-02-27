import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Badge from '@/models/Badge';
import User from '@/models/User';
import Notification from '@/models/Notification';

export async function POST(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        // Admin check
        const requestUser = await User.findById(payload.userId);
        if (!requestUser || requestUser.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const body = await req.json();
        const { userId, badgeId } = body;

        if (!userId || !badgeId) {
            return NextResponse.json({ error: 'Missing userId or badgeId' }, { status: 400 });
        }

        const badge = await Badge.findById(badgeId);
        if (!badge) {
            return NextResponse.json({ error: 'Badge not found' }, { status: 404 });
        }

        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Check if already awarded
        const hasBadge = targetUser.badges?.some((b: any) => b.badge.toString() === badgeId);
        if (hasBadge) {
            return NextResponse.json({ error: 'User already has this badge' }, { status: 409 });
        }

        // Award badge
        await User.findByIdAndUpdate(userId, {
            $push: {
                badges: {
                    badge: badgeId,
                    awardedAt: new Date()
                }
            }
        });

        // Notify user
        await Notification.create({
            recipient: userId,
            type: 'BadgeEarned',
            title: 'New Badge Unlocked!',
            message: `You earned the ${badge.name} badge!`,
            metadata: { badgeIcon: badge.icon, badgeColor: badge.rarity }
        });

        return NextResponse.json({ success: true, message: 'Badge awarded successfully' }, { status: 200 });
    } catch (error) {
        console.error('Badge award error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
