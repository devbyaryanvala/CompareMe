'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiLightningBolt } from 'react-icons/hi';
import { HiTrophy, HiBuildingLibrary } from 'react-icons/hi2';
import LeaderboardTabs from './components/LeaderboardTabs';
import Podium from './components/Podium';
import TierGroup from './components/TierGroup';

type LeaderboardUser = {
    _id: string;
    username: string;
    display_name?: string;
    profile_image_url?: string;
    xp: number;
    level: number;
    rank: number;
    tier: string;
};

type Season = {
    _id: string;
    name: string;
    number: number;
    startDate: string;
    endDate: string;
    isActive: boolean;
};

export default function LeaderboardPage() {
    const [users, setUsers] = useState<LeaderboardUser[]>([]);
    const [season, setSeason] = useState<Season | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeLeft, setTimeLeft] = useState('');
    const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');

    useEffect(() => {
        async function fetchData() {
            try {
                const [leaderboardRes, seasonRes] = await Promise.all([
                    fetch('/api/users/leaderboard'),
                    fetch('/api/seasons/current')
                ]);

                if (leaderboardRes.ok && seasonRes.ok) {
                    const lData = await leaderboardRes.json();
                    const sData = await seasonRes.json();
                    setUsers(lData.leaderboard);
                    setSeason(sData.season);
                } else {
                    setError('Failed to fetch data');
                }
            } catch (err) {
                setError('Error connecting to the server');
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    useEffect(() => {
        if (!season?.endDate) return;

        const interval = setInterval(() => {
            const now = new Date().getTime();
            const distance = new Date(season.endDate).getTime() - now;

            if (distance < 0) {
                clearInterval(interval);
                setTimeLeft('SEASON ENDED');
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

            setTimeLeft(`${days}d ${hours}h ${minutes}m`);
        }, 1000);

        return () => clearInterval(interval);
    }, [season]);

    const getTierStyle = (tier: string) => {
        switch (tier) {
            case 'Quantum': return { color: '#d946ef', glow: '0 0 20px rgba(217,70,239,0.5)', bg: 'rgba(217,70,239,0.1)', border: 'rgba(217,70,239,0.3)', icon: '🌌' };
            case 'Neon': return { color: '#06b6d4', glow: '0 0 15px rgba(6,182,212,0.4)', bg: 'rgba(6,182,212,0.1)', border: 'rgba(6,182,212,0.25)', icon: <HiLightningBolt size={14} /> };
            case 'Gold': return { color: '#fbbf24', glow: '0 0 15px rgba(251,191,36,0.3)', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', icon: <HiTrophy size={14} /> };
            case 'Silver': return { color: '#cbd5e1', glow: 'none', bg: 'rgba(203,213,225,0.05)', border: 'rgba(203,213,225,0.1)', icon: '🥈' };
            default: return { color: '#b45309', glow: 'none', bg: 'rgba(180,83,9,0.05)', border: 'rgba(180,83,9,0.1)', icon: '🥉' };
        }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-slate-500 font-medium">Loading Arena Data...</span>
                </div>
            </div>
        );
    }

    if (error) return <div className="text-center mt-20 text-red-400">{error}</div>;

    const top3 = users.slice(0, 3);
    const groupedUsers = users.reduce((acc, user) => {
        if (!acc[user.tier]) acc[user.tier] = [];
        acc[user.tier].push(user);
        return acc;
    }, {} as Record<string, LeaderboardUser[]>);

    const TIERS_ORDER = ['Quantum', 'Neon', 'Gold', 'Silver', 'Bronze'];

    return (
        <div className="max-w-4xl mx-auto py-4 md:py-6 pb-24 md:pb-6">

            {/* Header & Season Info */}
            <div className="text-center mb-8 relative">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-black gradient-text-animated uppercase tracking-widest mb-2"
                >
                    {season?.name || "Global Arena"}
                </motion.h1>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--accent-muted)] text-[var(--accent)] text-xs font-bold font-mono"
                >
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    SEASON ENDS IN: {timeLeft || "CALCULATING..."}
                </motion.div>
            </div>

            <LeaderboardTabs activeTab={activeTab} setActiveTab={setActiveTab} />

            {activeTab === 'current' ? (
                <div className="space-y-12">
                    <Podium top3={top3} getTierStyle={getTierStyle} />

                    {/* Grouped by Tier */}
                    <div className="space-y-8">
                        {TIERS_ORDER.map(tier => (
                            <TierGroup
                                key={tier}
                                tier={tier}
                                groupedUsers={groupedUsers}
                                getTierStyle={getTierStyle}
                            />
                        ))}
                    </div>
                </div>
            ) : (
                <div className="text-center py-20">
                    <HiBuildingLibrary className="text-purple-400 mb-6" size={56} />
                    <h2 className="text-2xl font-black text-white mb-3">Hall of Fame</h2>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                        Past season champions, legendary rivalries, and undisputed tier kings will be immortalized here soon.
                    </p>
                </div>
            )}
        </div>
    );
}
