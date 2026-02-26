'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type UserProfile = {
    _id: string;
    username: string;
    display_name?: string;
    age?: number;
    gender?: string;
    bio?: string;
    profile_image_url?: string;
    location?: string;
    occupation?: string;
    hobbies?: string;
    looking_for?: string;
    height?: string;
    level: number;
};

type Ratings = Record<string, { user1: number; user2: number }>;

const PARAMETERS = [
    { name: 'attractiveness', label: 'Looks', emoji: '🔥' },
    { name: 'personality', label: 'Personality', emoji: '✨' },
    { name: 'intelligence', label: 'Brains', emoji: '🧠' },
    { name: 'humor', label: 'Humor', emoji: '😂' },
    { name: 'vibe', label: 'Vibe', emoji: '🌊' },
];

export default function BrowsePage() {
    const [profiles, setProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [fetchingMore, setFetchingMore] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const defaultRatings = (): Ratings =>
        Object.fromEntries(PARAMETERS.map(p => [p.name, { user1: 3, user2: 3 }]));

    const [ratings, setRatings] = useState<Ratings>(defaultRatings());

    useEffect(() => {
        fetchProfiles();
    }, []);

    const fetchProfiles = async (keepProfiles: UserProfile[] = []) => {
        if (keepProfiles.length === 0) setLoading(true);
        else setFetchingMore(true);

        try {
            const res = await fetch('/api/users/browse');
            if (res.ok) {
                const data = await res.json();
                let combined = [...keepProfiles, ...data.profiles];
                for (let i = combined.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [combined[i], combined[j]] = [combined[j], combined[i]];
                }
                const pairsOnly = combined.slice(0, Math.floor(combined.length / 2) * 2);
                setProfiles(pairsOnly);
            } else {
                setError('Failed to load profiles');
            }
        } catch (err) {
            setError('An error occurred');
        } finally {
            setLoading(false);
            setFetchingMore(false);
        }
    };

    const handleRatingChange = (param: string, user: 'user1' | 'user2', value: number) => {
        setRatings(prev => ({
            ...prev,
            [param]: { ...prev[param], [user]: value }
        }));
    };

    const handleSubmitComparison = async () => {
        if (!profiles[0] || !profiles[1]) return;

        setSubmitting(true);
        try {
            const user1Ratings: Record<string, number> = {};
            const user2Ratings: Record<string, number> = {};
            for (const p of PARAMETERS) {
                user1Ratings[p.name] = ratings[p.name].user1;
                user2Ratings[p.name] = ratings[p.name].user2;
            }

            const res = await fetch(`/api/users/compare`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user1_id: profiles[0]._id,
                    user2_id: profiles[1]._id,
                    ratings: { user1: user1Ratings, user2: user2Ratings }
                })
            });

            if (res.ok) {
                setRatings(defaultRatings());
                const nextProfiles = profiles.slice(2);
                setProfiles(nextProfiles);
                if (nextProfiles.length < 2) {
                    fetchProfiles(nextProfiles);
                }
            } else {
                const data = await res.json();
                alert(`Error: ${data.error}`);
            }
        } catch (err) {
            alert('Error submitting ratings');
        } finally {
            setSubmitting(false);
        }
    };

    const handleSkip = () => {
        if (profiles.length < 2) return;
        const next = [...profiles];
        const user1 = next.shift()!;
        const user2 = next.shift()!;

        if (next.length >= 2) {
            next.splice(Math.floor(Math.random() * (next.length + 1)), 0, user1);
            next.splice(Math.floor(Math.random() * (next.length + 1)), 0, user2);
            for (let i = next.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [next[i], next[j]] = [next[j], next[i]];
            }
            setProfiles(next);
        } else {
            const pToKeep = [user1, user2, ...next];
            setProfiles(pToKeep);
            fetchProfiles(pToKeep);
        }
        setRatings(defaultRatings());
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-slate-500 font-medium">Loading Arena...</span>
                </div>
            </div>
        );
    }

    if (error) return <div className="text-center mt-20 text-red-400">{error}</div>;

    if (profiles.length < 2) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-6 px-4">
                <div className="glass neon-border-violet rounded-2xl p-8 md:p-10 text-center max-w-md w-full">
                    <div className="text-5xl mb-4">🏟️</div>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-2">The arena is empty!</h2>
                    <p className="text-slate-400 text-sm mb-6">Wait for more players to join, or check back later.</p>
                    <button onClick={() => fetchProfiles()} className="btn-neon px-8 py-3 rounded-xl text-sm w-full md:w-auto">
                        Refresh Arena
                    </button>
                </div>
            </div>
        );
    }

    const { 0: user1, 1: user2 } = profiles;

    const ProfileCard = ({ profile, side }: { profile: UserProfile, side: 'left' | 'right' }) => (
        <div className={`relative overflow-hidden min-h-[140px] md:min-h-[180px] w-full md:flex-1 ${side === 'left'
            ? 'rounded-t-2xl md:rounded-t-none md:rounded-l-2xl'
            : 'rounded-b-2xl md:rounded-b-none md:rounded-r-2xl'
            }`}>
            {profile.profile_image_url ? (
                <img src={profile.profile_image_url} alt={profile.username} className="w-full h-full object-cover opacity-50 hover:opacity-80 transition-opacity duration-500 absolute inset-0" />
            ) : (
                <div className={`w-full h-full flex items-center justify-center text-5xl md:text-6xl font-black ${side === 'left' ? 'text-cyan-900/30' : 'text-pink-900/30'} bg-[var(--surface-1)] absolute inset-0`}>
                    {profile.username.charAt(0).toUpperCase()}
                </div>
            )}
            <div className={`absolute bottom-0 w-full p-3 ${side === 'right' ? 'md:pl-8' : ''} bg-gradient-to-t ${side === 'left' ? 'from-cyan-950/90' : 'from-pink-950/90'} to-transparent`}>
                <h2 className="text-sm md:text-lg font-bold text-white mb-0.5 drop-shadow-lg truncate">
                    {profile.display_name || profile.username}
                </h2>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 items-center text-[9px] md:text-[10px] text-white/80 font-medium mb-1 drop-shadow-md">
                    {profile.occupation && <span className="truncate max-w-[100px] md:max-w-[120px]">💼 {profile.occupation}</span>}
                    {profile.height && <span>📏 {profile.height}</span>}
                    {profile.looking_for && <span>🎯 {profile.looking_for.charAt(0).toUpperCase() + profile.looking_for.slice(1)}</span>}
                </div>
                <div className="flex gap-2 items-center text-xs text-slate-300 drop-shadow-md">
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${side === 'left' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-pink-500/20 text-pink-300 border border-pink-500/30'}`}>
                        Lvl {profile.level}
                    </span>
                    {profile.age && <span className="text-slate-400">{profile.age} yr</span>}
                </div>
            </div>
        </div>
    );

    const FlameMeter = ({ value, onChange, color }: { value: number; onChange: (v: number) => void; color: 'cyan' | 'pink' }) => {
        const [hoverIndex, setHoverIndex] = useState<number | null>(null);
        const [burstIndex, setBurstIndex] = useState<number | null>(null);

        const colorVars = color === 'cyan'
            ? { active: '#06b6d4', glow: 'rgba(6,182,212,0.6)', dim: 'rgba(6,182,212,0.15)', burstColor: '#22d3ee' }
            : { active: '#ec4899', glow: 'rgba(236,72,153,0.6)', dim: 'rgba(236,72,153,0.15)', burstColor: '#f472b6' };

        const handleClick = (index: number) => {
            onChange(index);
            setBurstIndex(index);
            setTimeout(() => setBurstIndex(null), 600);
        };

        const displayValue = hoverIndex !== null ? hoverIndex : value;

        return (
            <div className="flex items-center justify-center">
                {[1, 2, 3, 4, 5].map((i) => {
                    const isActive = i <= displayValue;
                    const isSelected = i <= value && hoverIndex === null;
                    const isBurst = burstIndex !== null && i <= burstIndex;

                    return (
                        <button
                            key={i}
                            type="button"
                            onClick={() => handleClick(i)}
                            onMouseEnter={() => setHoverIndex(i)}
                            onMouseLeave={() => setHoverIndex(null)}
                            className="relative p-[3px] md:p-1 cursor-pointer transition-transform duration-150 hover:scale-125 active:scale-110 focus:outline-none"
                            style={{ filter: isActive ? `drop-shadow(0 0 6px ${colorVars.glow})` : 'none' }}
                        >
                            {isBurst && (
                                <span
                                    className="flame-burst"
                                    style={{ '--burst-color': colorVars.burstColor } as React.CSSProperties}
                                />
                            )}
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                className={`w-[14px] h-[14px] md:w-6 md:h-6 transition-all duration-200 ${isSelected ? 'flame-pulse' : ''}`}
                                fill={isActive ? colorVars.active : colorVars.dim}
                                stroke={isActive ? colorVars.active : 'rgba(148,163,184,0.25)'}
                                strokeWidth="1"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                            </svg>
                        </button>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="max-w-3xl mx-auto relative flex flex-col items-center py-2 px-1 md:px-4 pb-36 md:pb-4">
            <AnimatePresence mode="popLayout">
                <motion.div
                    key={`${user1._id}-${user2._id}`}
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: -20 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    className="w-full flex flex-col gap-3"
                >
                    {/* Profiles Header — stacked on mobile, side-by-side on desktop */}
                    {/* Desktop: side-by-side with skewed VS divider */}
                    <div className="hidden md:flex w-full rounded-2xl overflow-hidden relative glass" style={{ border: 'none' }}>
                        <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-cyan-500 to-cyan-500/0 z-10" style={{ boxShadow: '0 0 20px rgba(6,182,212,0.4)' }} />
                        <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-pink-500 to-pink-500/0 z-10" style={{ boxShadow: '0 0 20px rgba(236,72,153,0.4)' }} />

                        <ProfileCard profile={user1} side="left" />

                        <div className="w-14 bg-[var(--surface-0)] flex items-center justify-center relative z-10 -mx-7 skew-x-[-8deg]">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                className="skew-x-[8deg] w-11 h-11 rounded-full flex items-center justify-center"
                                style={{
                                    background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet), var(--neon-magenta))',
                                    boxShadow: '0 0 20px rgba(139,92,246,0.5), 0 0 40px rgba(139,92,246,0.2)'
                                }}
                            >
                                <span className="font-black italic text-white text-sm">VS</span>
                            </motion.div>
                        </div>

                        <ProfileCard profile={user2} side="right" />
                    </div>

                    {/* Mobile: stacked vertically with VS badge between */}
                    <div className="md:hidden flex flex-col items-center w-full gap-0">
                        <div className="w-full rounded-t-2xl overflow-hidden glass" style={{ border: 'none' }}>
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-cyan-500/0 z-10" style={{ boxShadow: '0 0 20px rgba(6,182,212,0.4)' }} />
                            <ProfileCard profile={user1} side="left" />
                        </div>

                        <div className="relative z-20 -my-5">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{
                                    background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet), var(--neon-magenta))',
                                    boxShadow: '0 0 20px rgba(139,92,246,0.5), 0 0 40px rgba(139,92,246,0.2)'
                                }}
                            >
                                <span className="font-black italic text-white text-xs">VS</span>
                            </motion.div>
                        </div>

                        <div className="w-full rounded-b-2xl overflow-hidden glass" style={{ border: 'none' }}>
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500/0 to-pink-500 z-10" style={{ boxShadow: '0 0 20px rgba(236,72,153,0.4)' }} />
                            <ProfileCard profile={user2} side="right" />
                        </div>
                    </div>

                    {/* Rating Section */}
                    <div className="glass neon-border-violet rounded-2xl p-2 md:p-5 w-full mx-auto flex flex-col gap-1">
                        <h3 className="text-center font-bold text-slate-500 uppercase tracking-[0.2em] text-[10px] mb-1 md:mb-2">Rate Each Player</h3>

                        {/* Column Headers */}
                        <div className="grid grid-cols-[56px_1fr_1fr] md:grid-cols-[100px_1fr_1fr] gap-1 md:gap-2 items-center px-1">
                            <div />
                            <div className="text-center text-[8px] md:text-[11px] font-bold text-cyan-400 uppercase tracking-wider truncate">{user1.display_name || user1.username}</div>
                            <div className="text-center text-[8px] md:text-[11px] font-bold text-pink-400 uppercase tracking-wider truncate">{user2.display_name || user2.username}</div>
                        </div>

                        <div className="flex flex-col gap-0.5 md:gap-2">
                            {PARAMETERS.map(param => (
                                <div key={param.name} className="grid grid-cols-[56px_1fr_1fr] md:grid-cols-[100px_1fr_1fr] gap-1 md:gap-2 items-center bg-[var(--surface-0)]/50 rounded-lg px-1.5 md:px-2 py-1.5 md:py-2.5">
                                    <div className="text-[10px] md:text-sm text-slate-400 font-semibold flex items-center gap-0.5 md:gap-1">
                                        <span className="text-[10px] md:text-base">{param.emoji}</span>
                                        {param.label}
                                    </div>
                                    <FlameMeter
                                        value={ratings[param.name].user1}
                                        onChange={(v) => handleRatingChange(param.name, 'user1', v)}
                                        color="cyan"
                                    />
                                    <FlameMeter
                                        value={ratings[param.name].user2}
                                        onChange={(v) => handleRatingChange(param.name, 'user2', v)}
                                        color="pink"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Action buttons — static in flow, always visible */}
            <div className="w-full mt-3 px-1 md:px-0">
                <div className="flex gap-3">
                    <button
                        onClick={handleSkip}
                        disabled={submitting || fetchingMore}
                        className="flex-1 py-3 md:py-2.5 rounded-xl glass hover:bg-white/5 font-bold text-slate-500 hover:text-slate-300 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm md:text-xs"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                        {fetchingMore ? 'Loading...' : 'Skip'}
                    </button>
                    <button
                        onClick={handleSubmitComparison}
                        disabled={submitting || fetchingMore}
                        className="flex-[2] py-3 md:py-2.5 rounded-xl btn-neon font-black text-sm md:text-xs tracking-wide disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {submitting || fetchingMore ? 'Submitting...' : 'SUBMIT RATINGS'}
                        {!(submitting || fetchingMore) && <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>}
                    </button>
                </div>
            </div>
        </div>
    );
}
