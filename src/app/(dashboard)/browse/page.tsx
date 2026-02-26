'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileCard from './components/ProfileCard';
import ProfileLightbox from './components/ProfileLightbox';
import ReportModal from './components/ReportModal';
import FlameMeter from './components/FlameMeter';

export type UserProfile = {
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
    badges?: Array<{
        badge: { _id: string; name: string; icon: string; rarity: string; text?: string };
        awardedAt: string;
    }>;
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

    // Block & Report State
    const [reportModalOpen, setReportModalOpen] = useState(false);
    const [reportedUserId, setReportedUserId] = useState<string | null>(null);
    const [reportReason, setReportReason] = useState('Inappropriate Profile Photo');
    const [reportContext, setReportContext] = useState('');
    const [blockingId, setBlockingId] = useState<string | null>(null);
    const [isReporting, setIsReporting] = useState(false);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [lightboxProfile, setLightboxProfile] = useState<UserProfile | null>(null);

    const toggleMenu = (userId: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenMenuId(openMenuId === userId ? null : userId);
    };

    const skipPairForever = () => {
        const next = profiles.slice(2);
        setProfiles(next);
        if (next.length < 2) {
            fetchProfiles(next);
        }
    };

    const handleBlock = async (userId: string) => {
        if (!confirm('Are you sure you want to block this user? They will no longer appear in your arena.')) return;
        setBlockingId(userId);
        try {
            const res = await fetch('/api/users/block', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetUserId: userId })
            });
            if (res.ok) {
                // Remove the current pair since one of them is blocked
                skipPairForever();
            } else {
                alert('Failed to block user');
            }
        } catch (e) {
            alert('Error blocking user');
        } finally {
            setBlockingId(null);
            setOpenMenuId(null);
        }
    };

    const openReportModal = (userId: string) => {
        setReportedUserId(userId);
        setReportModalOpen(true);
        setOpenMenuId(null);
    };

    const handleReportSubmit = async () => {
        if (!reportedUserId) return;
        setIsReporting(true);
        try {
            const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reportedUserId,
                    reason: reportReason,
                    context: reportContext
                })
            });
            if (res.ok) {
                alert('Report submitted successfully. Our team will review it shortly.');
                setReportModalOpen(false);
                setReportReason('Inappropriate Profile Photo');
                setReportContext('');
                skipPairForever();
            } else {
                alert('Failed to submit report');
            }
        } catch (e) {
            alert('Error submitting report');
        } finally {
            setIsReporting(false);
        }
    };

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
                    <div className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-slate-500 font-medium">Loading Arena...</span>
                </div>
            </div>
        );
    }

    if (error) return <div className="text-center mt-20 text-red-400">{error}</div>;

    if (profiles.length < 2) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-6 px-4">
                <div className="card rounded-2xl p-8 md:p-10 text-center max-w-md w-full">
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

    return (
        <div className="max-w-3xl mx-auto relative flex flex-col items-center py-2 px-1 md:px-4 pb-36 md:pb-4">

            <ProfileLightbox
                profile={lightboxProfile}
                isOpen={!!lightboxProfile}
                onClose={() => setLightboxProfile(null)}
            />

            <ReportModal
                isOpen={reportModalOpen}
                onClose={() => setReportModalOpen(false)}
                reportReason={reportReason}
                setReportReason={setReportReason}
                reportContext={reportContext}
                setReportContext={setReportContext}
                isReporting={isReporting}
                onSubmit={handleReportSubmit}
            />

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
                        <div className="absolute inset-y-0 left-0 w-[2px] bg-[var(--accent)] z-10" />
                        <div className="absolute inset-y-0 right-0 w-[2px] bg-[var(--accent)] z-10" />

                        <ProfileCard
                            profile={user1}
                            side="left"
                            openMenuId={openMenuId}
                            toggleMenu={toggleMenu}
                            openReportModal={openReportModal}
                            handleBlock={handleBlock}
                            blockingId={blockingId}
                            onImageClick={setLightboxProfile}
                        />

                        <div className="w-14 bg-[var(--surface-0)] flex items-center justify-center relative z-10 -mx-7 skew-x-[-8deg]">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                className="skew-x-[8deg] w-11 h-11 rounded-full flex items-center justify-center"
                                style={{
                                    background: 'var(--accent)',
                                }}
                            >
                                <span className="font-black italic text-white text-sm">VS</span>
                            </motion.div>
                        </div>

                        <ProfileCard
                            profile={user2}
                            side="right"
                            openMenuId={openMenuId}
                            toggleMenu={toggleMenu}
                            openReportModal={openReportModal}
                            handleBlock={handleBlock}
                            blockingId={blockingId}
                            onImageClick={setLightboxProfile}
                        />
                    </div>

                    {/* Mobile: stacked vertically with VS badge between */}
                    <div className="md:hidden flex flex-col items-center w-full gap-0">
                        <div className="w-full rounded-t-2xl overflow-hidden card" style={{ border: 'none' }}>
                            <ProfileCard
                                profile={user1}
                                side="left"
                                openMenuId={openMenuId}
                                toggleMenu={toggleMenu}
                                openReportModal={openReportModal}
                                handleBlock={handleBlock}
                                blockingId={blockingId}
                                onImageClick={setLightboxProfile}
                            />
                        </div>

                        <div className="relative z-20 -my-5">
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{
                                    background: 'var(--accent)',
                                }}
                            >
                                <span className="font-black italic text-white text-xs">VS</span>
                            </motion.div>
                        </div>

                        <div className="w-full rounded-b-2xl overflow-hidden card" style={{ border: 'none' }}>
                            <ProfileCard
                                profile={user2}
                                side="right"
                                openMenuId={openMenuId}
                                toggleMenu={toggleMenu}
                                openReportModal={openReportModal}
                                handleBlock={handleBlock}
                                blockingId={blockingId}
                                onImageClick={setLightboxProfile}
                            />
                        </div>
                    </div>

                    {/* Rating Section */}
                    <div className="card rounded-2xl p-2 md:p-5 w-full mx-auto flex flex-col gap-1">
                        <h3 className="text-center font-bold text-slate-500 uppercase tracking-[0.2em] text-[10px] mb-1 md:mb-2">Rate Each Player</h3>

                        {/* Column Headers */}
                        <div className="grid grid-cols-[56px_1fr_1fr] md:grid-cols-[100px_1fr_1fr] gap-1 md:gap-2 items-center px-1">
                            <div />
                            <div className="text-center text-[8px] md:text-[11px] font-bold text-[var(--accent)] uppercase tracking-wider truncate">{user1.display_name || user1.username}</div>
                            <div className="text-center text-[8px] md:text-[11px] font-bold text-[var(--accent-secondary)] uppercase tracking-wider truncate">{user2.display_name || user2.username}</div>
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
