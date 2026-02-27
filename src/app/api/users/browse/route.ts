import { getToken } from '@/lib/getToken';
import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import type { NextRequest } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Comparison from '@/models/Comparison';
import Report from '@/models/Report';
import mongoose from 'mongoose';
import '@/models/Badge';

export async function GET(req: NextRequest) {
    try {
        const token = getToken(req);
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const payload = verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        await dbConnect();

        const currentUser = await User.findById(payload.userId);
        if (!currentUser || currentUser.status === 'banned' || currentUser.status === 'suspended') {
            const response = NextResponse.json({ error: 'Account is not active' }, { status: 403 });
            response.cookies.delete('token');
            return response;
        }

        // Fetch users blocked by pending photo reports
        const pendingPhotoReports = await Report.find({ reason: 'Inappropriate Profile Photo', status: 'Pending' }).select('reportedUser');
        const blockedByPhotoReportIds = pendingPhotoReports.map(r => r.reportedUser);

        // Combine all excluded IDs
        const excludedIds = [
            new mongoose.Types.ObjectId(payload.userId),
            ...(currentUser.blocked_users || []),
            ...blockedByPhotoReportIds
        ];

        // Fetch past comparisons to avoid showing the exact SAME PAIR to the SAME RATER twice
        const pastComparisons = await Comparison.find({ rater_id: payload.userId }).select('user1_id user2_id');
        const pastPairSets = new Set(
            pastComparisons.map(c => {
                const u1 = c.user1_id.toString();
                const u2 = c.user2_id.toString();
                // Store pairs sorted alphabetically so order doesn't matter
                return u1 < u2 ? `${u1}-${u2}` : `${u2}-${u1}`;
            })
        );

        // Fetch a larger pool of random users
        const randomUsers = await User.aggregate([
            {
                $match: {
                    _id: { $nin: excludedIds },
                    blocked_users: { $ne: new mongoose.Types.ObjectId(payload.userId) },
                    role: { $ne: 'admin' },
                    status: { $nin: ['banned', 'suspended'] }
                }
            },
            { $sample: { size: 30 } },
            { $project: { password: 0, email: 0 } }
        ]);

        // Form valid pairs that haven't been compared by this user yet
        const validProfiles = [];
        const usedInCurrentBatch = new Set<string>();

        // Try to form pairs
        for (let i = 0; i < randomUsers.length; i++) {
            if (usedInCurrentBatch.has(randomUsers[i]._id.toString())) continue;

            for (let j = i + 1; j < randomUsers.length; j++) {
                if (usedInCurrentBatch.has(randomUsers[j]._id.toString())) continue;

                const u1 = randomUsers[i]._id.toString();
                const u2 = randomUsers[j]._id.toString();
                const pairKey = u1 < u2 ? `${u1}-${u2}` : `${u2}-${u1}`;

                if (!pastPairSets.has(pairKey)) {
                    // Found a valid pair
                    validProfiles.push(randomUsers[i]);
                    validProfiles.push(randomUsers[j]);
                    usedInCurrentBatch.add(u1);
                    usedInCurrentBatch.add(u2);
                    break;
                }
            }

            // Limit to 10 profiles (5 pairs) per request
            if (validProfiles.length >= 10) break;
        }

        const populatedProfiles = await User.populate(validProfiles, {
            path: 'badges.badge',
            select: 'name icon rarity text'
        });

        return NextResponse.json({ profiles: populatedProfiles }, { status: 200 });
    } catch (error) {
        console.error('Browse API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
