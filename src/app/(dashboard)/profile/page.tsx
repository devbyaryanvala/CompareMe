'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import HeroCard from './components/HeroCard';
import PlayerStats from './components/PlayerStats';
import BasicInfo from './components/BasicInfo';
import VibeAndMusic from './components/VibeAndMusic';
import BadgeCollection from './components/BadgeCollection';
import BlockedUsers from './components/BlockedUsers';

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [allBadges, setAllBadges] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch('/api/users/profile');
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                    setAllBadges(data.allBadges || []);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="w-12 h-12 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) return <div className="text-center mt-20 text-slate-400">Failed to load profile.</div>;

    const xpProgress = (user.xp % 10) * 10;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-6"
        >
            <HeroCard user={user} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <PlayerStats user={user} xpProgress={xpProgress} />
                <BasicInfo user={user} />
            </div>

            <VibeAndMusic user={user} />
            <BadgeCollection allBadges={allBadges} user={user} />
            <BlockedUsers user={user} setUser={setUser} />
        </motion.div>
    );
}
