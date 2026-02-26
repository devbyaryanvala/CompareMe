'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import HeroCard from '../components/HeroCard';
import PlayerStats from '../components/PlayerStats';
import BasicInfo from '../components/BasicInfo';
import VibeAndMusic from '../components/VibeAndMusic';
import BadgeCollection from '../components/BadgeCollection';

export default function PublicProfilePage() {
    const { id } = useParams();
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [allBadges, setAllBadges] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch(`/api/users/${id}/profile`);
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
                    setAllBadges(data.allBadges || []);
                } else if (res.status === 404) {
                    setError('User not found.');
                } else {
                    setError('Failed to load profile.');
                }
            } catch (err) {
                console.error(err);
                setError('An error occurred.');
            } finally {
                setLoading(false);
            }
        }
        if (id) fetchProfile();
    }, [id]);

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="w-12 h-12 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="text-center mt-20">
                <p className="text-slate-400 text-lg">{error || 'Failed to load profile.'}</p>
                <button onClick={() => router.back()} className="mt-4 text-[var(--accent)] hover:text-white underline text-sm">
                    Go Back
                </button>
            </div>
        );
    }

    const xpProgress = (user.xp % 10) * 10;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto space-y-6 pb-24 md:pb-6"
        >
            {/* Back Button */}
            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                Back
            </button>

            <HeroCard user={user} isPublicView={true} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <PlayerStats user={user} xpProgress={xpProgress} />
                <BasicInfo user={user} />
            </div>

            <VibeAndMusic user={user} />
            <BadgeCollection allBadges={allBadges} user={user} />
        </motion.div>
    );
}
