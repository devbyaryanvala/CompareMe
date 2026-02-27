import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import OTP from '@/models/OTP';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
    try {
        await dbConnect();

        const { username, email, password, otp, display_name, age, gender, bio, profile_image_url, location, occupation, hobbies, vibe_tags, music_taste, height } = await req.json();

        if (!username || !email || !password || !vibe_tags || !music_taste || !profile_image_url || typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
            return NextResponse.json({ error: 'Invalid input fields. Profile photo and all required fields must be provided.' }, { status: 400 });
        }

        if (!otp) {
            return NextResponse.json({ error: 'Verification OTP is required.' }, { status: 400 });
        }

        const existingUser = await User.findOne({
            $or: [{ email }, { username }],
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'Username or email already exists' },
                { status: 409 }
            );
        }

        // Verify OTP
        const otpRecord = await OTP.findOne({ email });
        if (!otpRecord) {
            return NextResponse.json({ error: 'OTP expired or not found. Please request a new one.' }, { status: 400 });
        }

        if (otpRecord.otp !== otp) {
            return NextResponse.json({ error: 'Invalid verification code.' }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            username,
            email,
            password: hashedPassword,
            ...(display_name && { display_name }),
            ...(age && { age: parseInt(age, 10) }),
            ...(gender && { gender }),
            ...(bio && { bio }),
            ...(profile_image_url && { profile_image_url }),
            ...(location && { location }),
            ...(occupation && { occupation }),
            ...(hobbies && { hobbies }),
            ...(vibe_tags && { vibe_tags }),
            ...(music_taste && { music_taste }),
            ...(height && { height }),
        });

        // Delete the used OTP
        await OTP.deleteOne({ email });

        const token = signToken({
            userId: newUser._id.toString(),
            username: newUser.username,
        });

        const response = NextResponse.json(
            { success: true, token, user: { id: newUser._id, username: newUser.username } },
            { status: 201 }
        );

        // Set HTTPOnly Cookie
        response.cookies.set({
            name: 'token',
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60, // 7 days
        });

        return response;
    } catch (error: any) {
        console.error('Registration error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
