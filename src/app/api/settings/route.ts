import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import SystemSettings from '@/models/SystemSettings';

export async function GET() {
    try {
        await dbConnect();

        let settings = await SystemSettings.findOne({});
        if (!settings) {
            settings = await SystemSettings.create({
                maintenanceMode: false,
                broadcastMessage: '',
                broadcastActive: false
            });
        }

        return NextResponse.json({ settings }, { status: 200 });
    } catch (error) {
        console.error('System settings GET error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
