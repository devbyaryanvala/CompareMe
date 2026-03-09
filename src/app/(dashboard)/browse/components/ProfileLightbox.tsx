'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { HiBriefcase, HiLightningBolt } from 'react-icons/hi';
import { HiArrowsUpDown } from 'react-icons/hi2';
import { TbTargetArrow } from 'react-icons/tb';
import React, { useState, useEffect } from 'react';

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
    account_privacy?: 'public' | 'private';
    badges?: Array<{
        badge: { _id: string; name: string; icon: string; rarity: string; text?: string };
        awardedAt: string;
    }>;
};

type ProfileLightboxProps = {
    profile: UserProfile | null;
    isOpen: boolean;
    onClose: () => void;
};

export default function ProfileLightbox({ profile, isOpen, onClose }: ProfileLightboxProps) {
    const [followStatus, setFollowStatus] = useState<'none' | 'following' | 'requested' | 'loading' | 'self'>('loading');

    useEffect(() => {
        if (isOpen && profile) {
            checkFollowStatus(profile._id);
        }
    }, [isOpen, profile]);

    const checkFollowStatus = async (targetId: string) => {
        setFollowStatus('loading');
        try {
            const res = await fetch(`/api/follow/status?targetId=${targetId}`);
            if (res.ok) {
                const data = await res.json();
                setFollowStatus(data.status); // 'none', 'following', 'requested', 'self'
            } else {
                setFollowStatus('none');
            }
        } catch (error) {
            setFollowStatus('none');
        }
    };

    const handleFollowAction = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!profile || followStatus === 'loading' || followStatus === 'self') return;

        try {
            if (followStatus === 'following' || followStatus === 'requested') {
                // Unfollow or Cancel Request
                setFollowStatus('loading');
                const res = await fetch('/api/follow/unfollow', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ targetId: profile._id })
                });
                if (res.ok) setFollowStatus('none');
            } else {
                // Follow Request
                setFollowStatus('loading');
                const res = await fetch('/api/follow/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ receiverId: profile._id })
                });
                if (res.ok) {
                    const data = await res.json();
                    setFollowStatus(data.status); // Should return 'following' or 'requested'
                } else {
                    setFollowStatus('none');
                }
            }
        } catch (error) {
            console.error('Follow action failed');
            setFollowStatus('none');
        }
    };

    if (!profile) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center"
                    onClick={onClose}
                >
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/90 backdrop-blur-md" />

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 z-[210] p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/10"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>

                    {/* Content Container */}
                    <motion.div
                        initial={{ scale: 0.92, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.92, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-[205] flex flex-col items-center w-full h-full md:h-auto md:max-h-[90vh] md:max-w-lg md:mx-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Image */}
                        <div className="flex-1 w-full flex items-center justify-center overflow-hidden md:rounded-2xl">
                            {profile.profile_image_url ? (
                                <img
                                    src={profile.profile_image_url}
                                    alt={profile.display_name || profile.username}
                                    className="w-full h-full object-contain md:object-cover md:max-h-[65vh] md:rounded-2xl"
                                    draggable={false}
                                />
                            ) : (
                                <div className="w-full h-full md:h-[50vh] flex items-center justify-center bg-[var(--surface-1)] md:rounded-2xl">
                                    <span className="text-8xl font-black text-white/10">
                                        {(profile.display_name || profile.username).charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* User Info Overlay — pinned to bottom */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/90 to-transparent p-5 pt-14 md:rounded-b-2xl">
                            <div className="flex items-start gap-3">
                                <div className="flex-1 min-w-0">
                                    {/* Name + Level */}
                                    <div className="flex items-center gap-2 mb-1">
                                        <h2 className="text-xl font-black text-white truncate">
                                            {profile.display_name || profile.username}
                                        </h2>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--border-accent)] shrink-0">
                                            Lvl {profile.level}
                                        </span>

                                        {followStatus !== 'self' && followStatus !== 'loading' && (
                                            <button
                                                onClick={handleFollowAction}
                                                className={`ml-auto px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${followStatus === 'following'
                                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                    : followStatus === 'requested'
                                                        ? 'bg-slate-500/20 text-slate-300 border border-slate-500/30'
                                                        : 'bg-[var(--accent)] text-white'
                                                    }`}
                                            >
                                                {followStatus === 'following' && 'Following'}
                                                {followStatus === 'requested' && 'Requested'}
                                                {followStatus === 'none' && 'Follow'}
                                            </button>
                                        )}
                                    </div>

                                    {/* Username + Age */}
                                    <div className="flex items-center gap-2 text-sm text-[var(--text-muted)] mb-3">
                                        <span>@{profile.username}</span>
                                        {profile.age && <span>· {profile.age} yr</span>}
                                        {profile.gender && <span>· {profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)}</span>}
                                    </div>

                                    {/* Bio */}
                                    {profile.bio && (
                                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3 line-clamp-3">
                                            {profile.bio}
                                        </p>
                                    )}

                                    {/* Tags Row */}
                                    <div className="flex flex-wrap gap-2">
                                        {profile.occupation && (
                                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/[0.06] text-white/70 border border-white/[0.08]">
                                                <HiBriefcase className="inline mr-1" size={14} /> {profile.occupation}
                                            </span>
                                        )}
                                        {profile.height && (
                                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/[0.06] text-white/70 border border-white/[0.08]">
                                                <HiArrowsUpDown className="inline mr-1" size={14} /> {profile.height}
                                            </span>
                                        )}
                                        {profile.location && (
                                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/[0.06] text-white/70 border border-white/[0.08]">
                                                📍 {profile.location}
                                            </span>
                                        )}
                                        {profile.looking_for && (
                                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/[0.06] text-white/70 border border-white/[0.08]">
                                                <TbTargetArrow className="inline mr-1" size={14} /> {profile.looking_for.charAt(0).toUpperCase() + profile.looking_for.slice(1)}
                                            </span>
                                        )}
                                        {profile.hobbies && (
                                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/[0.06] text-white/70 border border-white/[0.08]">
                                                <HiLightningBolt className="inline mr-1" size={14} /> {profile.hobbies}
                                            </span>
                                        )}
                                    </div>

                                    {/* Badges */}
                                    {profile.badges && profile.badges.length > 0 && (
                                        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/10">
                                            {profile.badges.slice(0, 5).map((b) => (
                                                <span
                                                    key={b.badge._id}
                                                    title={b.badge.name}
                                                    className="text-base bg-white/[0.06] rounded-full w-7 h-7 flex items-center justify-center border border-white/10"
                                                >
                                                    {b.badge.icon}
                                                </span>
                                            ))}
                                            {profile.badges.length > 5 && (
                                                <span className="text-[10px] text-white/40 font-bold ml-1">+{profile.badges.length - 5}</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
