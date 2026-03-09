'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

type UserSummary = {
    _id: string;
    username: string;
    display_name?: string;
    profile_image_url?: string;
    level: number;
};

type FollowListModalProps = {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    type: 'followers' | 'following';
    isOwnProfile: boolean;
};

export default function FollowListModal({ isOpen, onClose, userId, type, isOwnProfile }: FollowListModalProps) {
    const [users, setUsers] = useState<UserSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && userId) {
            fetchUsers();
        } else {
            setUsers([]);
        }
    }, [isOpen, userId, type]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/users/${userId}/${type}`);
            if (res.ok) {
                const data = await res.json();
                setUsers(data[type] || []);
            }
        } catch (error) {
            console.error('Failed to fetch follow list');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFollower = async (followerId: string) => {
        try {
            const res = await fetch('/api/follow/remove', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ followerId })
            });

            if (res.ok) {
                setUsers(prev => prev.filter(u => u._id !== followerId));
            }
        } catch (error) {
            console.error('Failed to remove follower');
        }
    };

    const handleUnfollow = async (targetId: string) => {
        try {
            const res = await fetch('/api/follow/unfollow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetId })
            });

            if (res.ok) {
                setUsers(prev => prev.filter(u => u._id !== targetId));
            }
        } catch (error) {
            console.error('Failed to unfollow');
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="relative w-full max-w-sm bg-[var(--surface-1)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between bg-[var(--surface-2)]">
                            <h3 className="font-bold text-white capitalize">{type}</h3>
                            <button onClick={onClose} className="p-1 text-[var(--text-muted)] hover:text-white transition-colors">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                            </button>
                        </div>

                        {/* List */}
                        <div className="flex-1 overflow-y-auto p-2">
                            {loading ? (
                                <div className="flex justify-center p-8">
                                    <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : users.length === 0 ? (
                                <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                                    No {type} found.
                                </div>
                            ) : (
                                <div className="flex flex-col gap-1">
                                    {users.map(u => (
                                        <div key={u._id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.04] transition-colors">
                                            <Link href={`/profile/${u._id}`} onClick={onClose} className="shrink-0">
                                                <div className="w-10 h-10 rounded-full border border-[var(--border-subtle)] overflow-hidden bg-[var(--surface-2)]">
                                                    {u.profile_image_url ? (
                                                        <img src={u.profile_image_url} alt={u.username} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center font-bold text-slate-500">
                                                            {(u.display_name || u.username).charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                </div>
                                            </Link>
                                            <Link href={`/profile/${u._id}`} onClick={onClose} className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-white truncate">
                                                    {u.display_name || u.username}
                                                </p>
                                                <p className="text-xs text-[var(--text-muted)] truncate">@{u.username}</p>
                                            </Link>

                                            {/* Actions */}
                                            {isOwnProfile && type === 'followers' && (
                                                <button
                                                    onClick={() => handleRemoveFollower(u._id)}
                                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white transition-colors"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                            {isOwnProfile && type === 'following' && (
                                                <button
                                                    onClick={() => handleUnfollow(u._id)}
                                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-white transition-colors"
                                                >
                                                    Unfollow
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
