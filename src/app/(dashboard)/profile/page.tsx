'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch('/api/users/profile');
                if (res.ok) {
                    const data = await res.json();
                    setUser(data.user);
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
                <div className="w-12 h-12 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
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
            {/* Hero Card */}
            <div className="glass neon-border-violet rounded-2xl p-8 relative overflow-hidden flex flex-col items-center">
                {/* Background gradient */}
                <div className="absolute top-0 left-0 w-full h-36 bg-gradient-to-br from-violet-600/15 via-cyan-600/10 to-pink-600/15" />
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

                {/* Avatar */}
                <div
                    className="relative w-28 h-28 rounded-full overflow-hidden mt-10 mb-4"
                    style={{
                        border: '3px solid var(--neon-violet)',
                        boxShadow: '0 0 20px rgba(139,92,246,0.3), 0 0 40px rgba(139,92,246,0.1)',
                    }}
                >
                    {user.profile_image_url ? (
                        <img src={user.profile_image_url} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-[var(--surface-2)] flex items-center justify-center">
                            <span className="text-3xl text-slate-500 font-bold">{user.username.charAt(0).toUpperCase()}</span>
                        </div>
                    )}
                </div>

                {/* Name */}
                <h1 className="text-2xl font-bold text-white mb-1">
                    {user.display_name || user.username}
                </h1>
                <p className="text-violet-400 text-sm font-medium mb-4">@{user.username}</p>

                {/* Bio */}
                <p className="text-slate-400 text-center max-w-md mx-auto mb-6 text-sm leading-relaxed">
                    {user.bio || 'This mysterious player hasn\'t written a bio yet.'}
                </p>

                <Link
                    href="/profile/edit"
                    className="px-6 py-2.5 glass neon-border-violet rounded-xl text-sm font-semibold text-violet-300 hover:text-white hover:bg-violet-500/10 transition-all"
                >
                    Edit Profile
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Player Stats */}
                <div className="glass neon-border-cyan rounded-2xl p-6">
                    <h2 className="text-base font-bold mb-5 flex items-center gap-2 text-white">
                        <span className="text-cyan-400">⚡</span> Player Stats
                    </h2>

                    <div className="space-y-5">
                        {/* XP Bar */}
                        <div>
                            <div className="flex justify-between text-xs mb-2">
                                <span className="text-slate-400 font-semibold">Level {user.level}</span>
                                <span className="text-cyan-400 font-bold">{user.xp} XP</span>
                            </div>
                            <div className="h-3 bg-[var(--surface-0)] rounded-full overflow-hidden relative">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${xpProgress}%` }}
                                    transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
                                    className="h-full rounded-full relative"
                                    style={{
                                        background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-violet))',
                                        boxShadow: '0 0 10px rgba(6,182,212,0.4)',
                                    }}
                                >
                                    {/* Shimmer */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skeleton-shimmer rounded-full" />
                                </motion.div>
                            </div>
                            <p className="text-[10px] text-slate-600 mt-1.5 text-right font-medium">
                                {10 - (user.xp % 10)} XP to Level {user.level + 1}
                            </p>
                        </div>

                        {/* Quick Stats */}
                        <div className="flex gap-3">
                            <div className="flex-1 bg-[var(--surface-0)] rounded-xl p-4 text-center border border-[var(--glass-border)]">
                                <p className="text-[10px] text-slate-500 mb-1 font-semibold uppercase tracking-wider">Rank</p>
                                <p className="text-xl font-black text-white">—</p>
                            </div>
                            <div className="flex-1 bg-[var(--surface-0)] rounded-xl p-4 text-center border border-[var(--glass-border)]">
                                <p className="text-[10px] text-slate-500 mb-1 font-semibold uppercase tracking-wider">Ratings</p>
                                <p className="text-xl font-black text-white">—</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Basic Info */}
                <div className="glass neon-border-magenta rounded-2xl p-6">
                    <h2 className="text-base font-bold mb-5 flex items-center gap-2 text-white">
                        <span className="text-pink-400">👤</span> Basic Info
                    </h2>

                    <ul className="space-y-2.5">
                        {[
                            { label: 'Age', value: user.age || 'Not set' },
                            { label: 'Gender', value: user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Not set' },
                            { label: 'Height', value: user.height || 'Not set' },
                            { label: 'Location', value: user.location || 'Not set' },
                            { label: 'Occupation', value: user.occupation || 'Not set' },
                            { label: 'Hobbies', value: user.hobbies || 'Not set' },
                            { label: 'Joined', value: new Date(user.createdAt).toLocaleDateString() },
                        ].map(item => (
                            <li key={item.label} className="flex justify-between items-center bg-[var(--surface-0)] p-3 rounded-xl border border-[var(--glass-border)]">
                                <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{item.label}</span>
                                <span className="text-white text-sm font-medium text-right max-w-[60%]">{item.value}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Vibe & Music Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
                {/* Vibe Check */}
                <div className="glass neon-border-cyan rounded-2xl p-6">
                    <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-white">
                        <span className="text-cyan-400">⚡</span> Vibe Check
                    </h2>
                    {user.vibe_tags && user.vibe_tags.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {user.vibe_tags.map((tag: string) => (
                                <span
                                    key={tag}
                                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/15 border border-cyan-500/40 text-cyan-300"
                                    style={{ boxShadow: '0 0 12px rgba(6,182,212,0.4)' }}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 italic">No vibes set yet.</p>
                    )}
                </div>

                {/* Music Taste */}
                <div className="glass neon-border-pink rounded-2xl p-6">
                    <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-white">
                        <span className="text-pink-400">🎵</span> Music Taste
                    </h2>
                    {user.music_taste && user.music_taste.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {user.music_taste.map((tag: string) => (
                                <span
                                    key={tag}
                                    className="px-3 py-1.5 rounded-full text-xs font-semibold bg-pink-500/15 border border-pink-500/40 text-pink-300"
                                    style={{ boxShadow: '0 0 12px rgba(236,72,153,0.4)' }}
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500 italic">No music taste set yet.</p>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
