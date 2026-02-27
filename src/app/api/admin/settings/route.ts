import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import SystemSettings from '@/models/SystemSettings';

export async function PUT(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        // Verify Admin Role
        const currentUser = await User.findById(payload.userId);
        if (!currentUser || currentUser.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden. Admin access required.' }, { status: 403 });
        }

        const body = await req.json();
        const { maintenanceMode, broadcastMessage, broadcastActive } = body;

        let settings = await SystemSettings.findOne({});
        if (!settings) {
            settings = new SystemSettings();
        }

        if (maintenanceMode !== undefined) settings.maintenanceMode = maintenanceMode;
        if (broadcastMessage !== undefined) settings.broadcastMessage = broadcastMessage;
        if (broadcastActive !== undefined) settings.broadcastActive = broadcastActive;

        await settings.save();

        return NextResponse.json({ message: 'Settings updated successfully', settings }, { status: 200 });
    } catch (error) {
        console.error('System settings update error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
