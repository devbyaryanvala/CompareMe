'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { HiStar, HiBellSlash } from 'react-icons/hi2';

type NotificationItem = {
    _id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    metadata?: any;
    status?: 'pending' | 'accepted' | 'rejected'; // Local state for follow requests
};

const MYSTERY_MESSAGES = [
    (cat: string) => `A mysterious stranger rated your ${cat}`,
    (cat: string) => `Someone in the arena judged your ${cat}`,
    (cat: string) => `An anonymous player weighed in on your ${cat}`,
    (cat: string) => `Your ${cat} caught someone's attention`,
    (cat: string) => `A shadow player rated your ${cat}`,
];

function timeAgo(date: string): string {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [notifRes] = await Promise.all([
                    fetch('/api/notifications'),
                    fetch('/api/notifications/read', { method: 'POST' }),
                ]);

                if (notifRes.ok) {
                    const data = await notifRes.json();
                    setNotifications(data.notifications.map((n: any) => ({ ...n, status: n.type === 'FriendRequest' ? (n.metadata?.request_status || 'pending') : undefined })));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleFollowRequest = async (requestId: string, action: 'accept' | 'reject', index: number) => {
        try {
            const res = await fetch(`/api/follow/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId })
            });

            if (res.ok) {
                // Update local UI state to hide buttons
                setNotifications(prev => {
                    const updated = [...prev];
                    updated[index].status = action === 'accept' ? 'accepted' : 'rejected';
                    return updated;
                });
            }
        } catch (error) {
            console.error('Failed to update follow request');
        }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto pb-24 md:pb-6"
        >
            <div className="flex items-center gap-3 mb-6">
                <div
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--accent)]"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                    </svg>
                </div>
                <div>
                    <h1 className="text-2xl font-black text-white">Alerts</h1>
                    <p className="text-xs text-[var(--text-muted)]">Anonymous signals from the arena</p>
                </div>
            </div>

            {notifications.length === 0 ? (
                <div className="card rounded-2xl p-10 text-center flex flex-col items-center">
                    <HiBellSlash className="text-5xl text-slate-500 mb-4" />
                    <h2 className="text-xl font-bold text-white mb-2">No signals yet</h2>
                    <p className="text-[var(--text-secondary)] text-sm">When someone rates you in the arena, you'll see it here. Stay mysterious.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {notifications.map((notif, index) => {
                        const msgFn = MYSTERY_MESSAGES[index % MYSTERY_MESSAGES.length];
                        const isNew = !notif.read;
                        const profileId = notif.type === 'FriendRequest' ? notif.metadata?.sender_id
                            : notif.metadata?.follower_id ? notif.metadata.follower_id
                                : notif.metadata?.accepted_by ? notif.metadata.accepted_by : null;

                        return (
                            <motion.div
                                key={notif._id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.03 }}
                            >
                                <Link
                                    href={profileId ? `/profile/${profileId}` : '#'}
                                    onClick={(e) => {
                                        if (!profileId) e.preventDefault();
                                    }}
                                    className={`card rounded-xl p-4 flex items-start gap-4 transition-all duration-300 hover:bg-white/[0.02] ${isNew ? 'border-[var(--border-accent)]' : ''}`}
                                >
                                    {/* Anonymous Avatar */}
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                                        style={{
                                            background: isNew
                                                ? 'var(--accent-muted)'
                                                : 'var(--surface-2)',
                                        }}
                                    >
                                        <span className="text-lg flex items-center justify-center">{isNew ? <HiStar className="text-yellow-400" size={20} /> : <HiBellSlash className="text-slate-400" size={18} />}</span>
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm hover:underline underline-offset-2 ${isNew ? 'text-white font-semibold' : 'text-[var(--text-secondary)]'}`}>
                                            {notif.type === 'FriendRequest'
                                                ? 'Someone wants to follow you'
                                                : notif.type === 'SystemMessage' && notif.title === 'New Follower'
                                                    ? 'You have a new follower'
                                                    : notif.type === 'SystemMessage' && notif.title === 'Request Accepted'
                                                        ? 'Your follow request was accepted!'
                                                        : notif.message || msgFn(notif.type || 'Rating')}
                                        </p>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${isNew
                                                ? 'bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--border-accent)]'
                                                : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                                                }`}>
                                                {notif.type === 'FriendRequest' ? 'Request' : (notif.type || '').replace('_', ' ')}
                                            </span>
                                            <span className="text-[10px] text-[var(--text-muted)]">
                                                {timeAgo(notif.createdAt)}
                                            </span>
                                        </div>

                                        {/* Follow Request Actions */}
                                        {notif.type === 'FriendRequest' && notif.metadata?.request_id && notif.status === 'pending' && (
                                            <div className="flex gap-2 mt-3 cursor-default" onClick={(e) => e.preventDefault()}>
                                                <button
                                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleFollowRequest(notif.metadata.request_id, 'accept', index); }}
                                                    className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                                                >
                                                    Accept
                                                </button>
                                                <button
                                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleFollowRequest(notif.metadata.request_id, 'reject', index); }}
                                                    className="px-4 py-1.5 bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-slate-300 text-xs font-bold rounded-lg border border-[var(--border)] transition-colors cursor-pointer"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        )}
                                        {notif.type === 'FriendRequest' && notif.status === 'accepted' && (
                                            <div className="mt-2 text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded w-fit border border-emerald-500/20">
                                                Request Accepted
                                            </div>
                                        )}
                                        {notif.type === 'FriendRequest' && notif.status === 'rejected' && (
                                            <div className="mt-2 text-xs font-semibold text-slate-400 bg-slate-500/10 px-3 py-1.5 rounded w-fit border border-slate-500/20">
                                                Request Declined
                                            </div>
                                        )}
                                    </div>

                                    {/* New indicator dot */}
                                    {isNew && (
                                        <div className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 mt-2 animate-pulse" />
                                    )}
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
}
