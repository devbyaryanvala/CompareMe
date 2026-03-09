import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Badge from '@/models/Badge';

export async function GET(req: NextRequest) {
    try {
        const token = getToken(req);

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const payload = verifyToken(token);

        if (!payload) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await User.findById(payload.userId)
            .populate('blocked_users', 'username display_name profile_image_url')
            .populate('badges.badge', 'name description icon rarity')
            .select('-password');

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const allBadges = await Badge.find().sort({ createdAt: 1 });

        return NextResponse.json({ user, allBadges }, { status: 200 });
    } catch (error) {
        console.error('Profile GET error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const body = await req.json();
        const { display_name, age, gender, bio, location, profile_image_url, occupation, hobbies, vibe_tags, music_taste, height, account_privacy } = body;

        if (!profile_image_url) {
            return NextResponse.json({ error: 'Profile photo is required' }, { status: 400 });
        }

        await dbConnect();

        const updatedUser = await User.findByIdAndUpdate(
            payload.userId,
            {
                $set: {
                    display_name,
                    age,
                    gender,
                    bio,
                    location,
                    profile_image_url,
                    occupation,
                    hobbies,
                    vibe_tags,
                    music_taste,
                    height,
                    account_privacy,
                }
            },
            { new: true }
        ).select('-password');

        return NextResponse.json({ success: true, user: updatedUser }, { status: 200 });
    } catch (error) {
        console.error('Profile PUT error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
