import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
    try {
        await dbConnect();

        const { username, email, password, display_name, age, gender, bio, profile_image_url, location, occupation, hobbies, looking_for, height } = await req.json();

        if (!username || !email || !password || typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
            return NextResponse.json({ error: 'Invalid input fields' }, { status: 400 });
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
            ...(looking_for && { looking_for }),
            ...(height && { height }),
        });

        const token = signToken({
            userId: newUser._id.toString(),
            username: newUser.username,
        });

        const response = NextResponse.json(
            { success: true, user: { id: newUser._id, username: newUser.username } },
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
