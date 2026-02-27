import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(req: NextRequest) {
    try {
        const token = getToken(req);

        if (!token) {
            return NextResponse.json({ user: null }, { status: 401 });
        }

        const payload = verifyToken(token);

        if (!payload) {
            return NextResponse.json({ user: null }, { status: 401 });
        }

        await dbConnect();
        // Since we added `role` to the schema and we don't exclude it here, the frontend will receive the user's role.
        const user = await User.findById(payload.userId).select('-password');

        if (!user) {
            return NextResponse.json({ user: null }, { status: 404 });
        }

        if (user.status === 'banned' || user.status === 'suspended') {
            const response = NextResponse.json(
                { user: null, error: `Account is ${user.status}` },
                { status: 403 }
            );
            response.cookies.delete('token');
            return response;
        }

        return NextResponse.json({ user }, { status: 200 });
    } catch (error) {
        console.error('Auth me error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
