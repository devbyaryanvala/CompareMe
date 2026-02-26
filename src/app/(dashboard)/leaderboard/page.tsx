'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type LeaderboardUser = {
    _id: string;
    username: string;
    display_name?: string;
    profile_image_url?: string;
    xp: number;
    level: number;
};

export default function LeaderboardPage() {
    const [users, setUsers] = useState<LeaderboardUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchLeaderboard() {
            try {
                const res = await fetch('/api/users/leaderboard');
                if (res.ok) {
                    const data = await res.json();
                    setUsers(data.leaderboard);
                } else {
                    setError('Failed to fetch leaderboard');
                }
            } catch (err) {
                setError('Error connecting to the server');
            } finally {
                setLoading(false);
            }
        }
        fetchLeaderboard();
    }, []);

    const getRankStyle = (index: number) => {
        switch (index) {
            case 0: return { color: '#fbbf24', glow: '0 0 15px rgba(251,191,36,0.5)', bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', medal: '👑' };
            case 1: return { color: '#cbd5e1', glow: '0 0 15px rgba(203,213,225,0.4)', bg: 'rgba(203,213,225,0.06)', border: 'rgba(203,213,225,0.15)', medal: '🥈' };
            case 2: return { color: '#d97706', glow: '0 0 15px rgba(217,119,6,0.4)', bg: 'rgba(217,119,6,0.06)', border: 'rgba(217,119,6,0.15)', medal: '🥉' };
            default: return { color: '#475569', glow: 'none', bg: 'transparent', border: 'transparent', medal: '' };
        }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-slate-500 font-medium">Loading Ranks...</span>
                </div>
            </div>
        );
    }

    if (error) return <div className="text-center mt-20 text-red-400">{error}</div>;

    // Separate top 3 and rest
    const top3 = users.slice(0, 3);
    const rest = users.slice(3);

    return (
        <div className="max-w-4xl mx-auto py-6 pb-24 md:pb-6">
            <div className="text-center mb-10">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-black gradient-text-animated mb-3"
                >
                    GLOBAL ARENA
                </motion.h1>
                <p className="text-slate-500 text-sm font-medium">The most legendary players, ranked by true influence.</p>
            </div>

            {/* Top 3 Podium */}
            {top3.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-end justify-center gap-3 md:gap-4 mb-10 px-2"
                >
                    {/* Reorder: 2nd, 1st, 3rd for podium layout */}
                    {[top3[1], top3[0], top3[2]].filter(Boolean).map((user, displayIdx) => {
                        const actualRank = displayIdx === 0 ? 1 : displayIdx === 1 ? 0 : 2;
                        const style = getRankStyle(actualRank);
                        const isFirst = actualRank === 0;

                        return (
                            <motion.div
                                key={user._id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + displayIdx * 0.1 }}
                                className={`flex flex-col items-center glass rounded-2xl p-4 md:p-5 ${isFirst ? 'pb-6 md:pb-8 -mt-4' : ''}`}
                                style={{
                                    borderColor: style.border,
                                    background: style.bg,
                                    boxShadow: style.glow,
                                    width: isFirst ? '160px' : '140px',
                                }}
                            >
                                {/* Medal */}
                                <span className="text-2xl md:text-3xl mb-2">{style.medal}</span>

                                {/* Avatar */}
                                <div
                                    className={`${isFirst ? 'w-16 h-16 md:w-20 md:h-20' : 'w-12 h-12 md:w-14 md:h-14'} rounded-full overflow-hidden border-2 mb-3`}
                                    style={{ borderColor: style.color, boxShadow: `0 0 12px ${style.color}40` }}
                                >
                                    {user.profile_image_url ? (
                                        <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-[var(--surface-2)] flex items-center justify-center font-bold text-slate-400 text-sm">
                                            {user.username.substring(0, 2).toUpperCase()}
                                        </div>
                                    )}
                                </div>

                                {/* Name */}
                                <p className={`font-bold text-white text-center leading-tight ${isFirst ? 'text-sm md:text-base' : 'text-xs md:text-sm'}`}>
                                    {user.display_name || user.username}
                                </p>
                                <p className="text-[10px] text-violet-400 font-medium mt-0.5">@{user.username}</p>

                                {/* XP */}
                                <div className="mt-3">
                                    <p className="font-black text-lg md:text-xl" style={{ color: style.color }}>{user.xp.toLocaleString()}</p>
                                    <p className="text-[10px] text-slate-500 text-center font-medium">XP</p>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            )}

            {/* Remaining Players */}
            {rest.length > 0 && (
                <div className="glass neon-border-violet rounded-2xl overflow-hidden p-1.5">
                    {/* Header */}
                    <div className="grid grid-cols-12 gap-3 px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em]">
                        <div className="col-span-1 text-center">#</div>
                        <div className="col-span-6 md:col-span-5">Player</div>
                        <div className="col-span-2 text-center hidden md:block">Level</div>
                        <div className="col-span-5 md:col-span-4 text-right">Total XP</div>
                    </div>

                    <div className="space-y-1">
                        {rest.map((user, index) => (
                            <motion.div
                                key={user._id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + index * 0.03 }}
                                className="grid grid-cols-12 gap-3 items-center p-3 rounded-xl hover:bg-white/[0.03] transition-all duration-200 group"
                            >
                                <div className="col-span-1 text-center font-bold text-slate-600 text-sm">
                                    {index + 4}
                                </div>

                                <div className="col-span-6 md:col-span-5 flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full overflow-hidden border border-[var(--surface-3)] group-hover:border-violet-500/30 transition-colors">
                                        {user.profile_image_url ? (
                                            <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-[var(--surface-2)] flex items-center justify-center font-bold text-slate-500 text-[10px]">
                                                {user.username.substring(0, 2).toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-white text-sm">{user.display_name || user.username}</p>
                                        <p className="text-[10px] text-violet-400/70">@{user.username}</p>
                                    </div>
                                </div>

                                <div className="col-span-2 text-center hidden md:flex items-center justify-center">
                                    <div className="px-2.5 py-0.5 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-full text-xs font-bold">
                                        ★ {user.level}
                                    </div>
                                </div>

                                <div className="col-span-5 md:col-span-4 text-right">
                                    <p className="text-base font-black text-white">{user.xp.toLocaleString()}</p>
                                    <p className="text-[10px] text-slate-600 font-medium">XP</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
