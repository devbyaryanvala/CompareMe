'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileCard from './components/ProfileCard';
import ProfileLightbox from './components/ProfileLightbox';
import ReportModal from './components/ReportModal';
import FlameMeter from './components/FlameMeter';
import { HiFire, HiSparkles, HiLightningBolt, HiViewGrid } from 'react-icons/hi';
import { HiFaceSmile, HiSignal } from 'react-icons/hi2';
import { FaBrain } from 'react-icons/fa6';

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
    { name: 'attractiveness', label: 'Looks', icon: <HiFire size={14} className="text-orange-400" /> },
    { name: 'personality', label: 'Personality', icon: <HiSparkles size={14} className="text-purple-400" /> },
    { name: 'intelligence', label: 'Brains', icon: <FaBrain size={14} className="text-pink-400" /> },
    { name: 'humor', label: 'Humor', icon: <HiFaceSmile size={14} className="text-yellow-400" /> },
    { name: 'vibe', label: 'Vibe', icon: <HiSignal size={14} className="text-cyan-400" /> },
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

    // Compute average score for rating display
    const getAvgScore = (param: string, user: 'user1' | 'user2') => {
        return ratings[param][user].toFixed(1);
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-2 border-[var(--accent-left)] border-t-transparent rounded-full animate-spin" />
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
                    <HiViewGrid className="text-[var(--accent-left)] mb-4" size={48} />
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
        <div className="max-w-4xl mx-auto relative flex flex-col items-center py-1 px-1 md:px-4 pb-28 md:pb-4">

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
                    className="w-full flex flex-col gap-2 md:gap-3"
                >
                    {/* Player Cards — side by side with VS */}
                    <div className="flex items-center gap-2 md:gap-4 w-full">
                        <div className="flex-1 min-w-0">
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

                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                            className="flex-shrink-0"
                        >
                            <span className="text-2xl md:text-4xl font-black italic text-white drop-shadow-lg" style={{ textShadow: '0 0 20px rgba(249,115,22,0.3), 0 0 40px rgba(168,85,247,0.2)' }}>
                                VS
                            </span>
                        </motion.div>

                        <div className="flex-1 min-w-0">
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
                    <div className="rounded-xl bg-[var(--card-bg)] border border-[var(--border)] p-2 md:p-4 w-full flex flex-col gap-1">
                        <h3 className="text-center font-bold text-slate-500 uppercase tracking-[0.2em] text-[9px] md:text-[10px] mb-0.5 md:mb-1">Rate Each Player</h3>

                        {/* Column Headers */}
                        <div className="arena-rating-row" style={{ background: 'transparent', padding: '0 12px' }}>
                            <div />
                            <div className="text-center text-[9px] md:text-[11px] font-bold text-[var(--accent-left)] uppercase tracking-wider truncate">{user1.display_name || user1.username}</div>
                            <div className="text-center text-[9px] md:text-[11px] font-bold text-[var(--accent-right)] uppercase tracking-wider truncate">{user2.display_name || user2.username}</div>
                            <div className="text-center text-[9px] md:text-[10px] font-semibold text-[var(--text-muted)]">Score</div>
                        </div>

                        <div className="flex flex-col gap-1">
                            {PARAMETERS.map(param => {
                                const avg = ((ratings[param.name].user1 + ratings[param.name].user2) / 2).toFixed(1);
                                return (
                                    <div key={param.name} className="arena-rating-row">
                                        <div className="text-[10px] md:text-sm text-slate-400 font-semibold flex items-center gap-0.5 md:gap-1">
                                            <span className="text-[10px] md:text-base">{param.icon}</span>
                                            {param.label}
                                        </div>
                                        <FlameMeter
                                            value={ratings[param.name].user1}
                                            onChange={(v) => handleRatingChange(param.name, 'user1', v)}
                                            side="left"
                                        />
                                        <FlameMeter
                                            value={ratings[param.name].user2}
                                            onChange={(v) => handleRatingChange(param.name, 'user2', v)}
                                            side="right"
                                        />
                                        <div className="text-center text-xs md:text-sm font-bold text-white">
                                            {avg}<span className="text-[var(--text-muted)] font-normal">/5</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Action buttons */}
            <div className="w-full mt-2 px-1 md:px-0 flex flex-col gap-2">
                <button
                    onClick={handleSubmitComparison}
                    disabled={submitting || fetchingMore}
                    className="w-full py-3 md:py-3.5 rounded-xl btn-neon font-black text-xs md:text-sm tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {submitting || fetchingMore ? 'Submitting...' : 'SUBMIT MY RATING'}
                </button>
                <button
                    onClick={handleSkip}
                    disabled={submitting || fetchingMore}
                    className="w-full py-2 md:py-2.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] font-semibold text-slate-500 hover:text-slate-300 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-xs border border-[var(--border)]"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    {fetchingMore ? 'Loading...' : 'Skip Pair'}
                </button>
            </div>
        </div>
    );
}
