'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type NotificationItem = {
    _id: string;
    category: string;
    seen: boolean;
    createdAt: string;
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
                    setNotifications(data.notifications);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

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
                <div className="card rounded-2xl p-10 text-center">
                    <div className="text-5xl mb-4">🔕</div>
                    <h2 className="text-xl font-bold text-white mb-2">No signals yet</h2>
                    <p className="text-[var(--text-secondary)] text-sm">When someone rates you in the arena, you'll see it here. Stay mysterious.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {notifications.map((notif, index) => {
                        const msgFn = MYSTERY_MESSAGES[index % MYSTERY_MESSAGES.length];
                        const isNew = !notif.seen;

                        return (
                            <motion.div
                                key={notif._id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.03 }}
                                className={`card rounded-xl p-4 flex items-start gap-4 transition-all duration-300 ${isNew
                                    ? 'border-[var(--border-accent)]'
                                    : ''
                                    }`}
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
                                    <span className="text-lg">{isNew ? '🎭' : '👻'}</span>
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${isNew ? 'text-white font-semibold' : 'text-[var(--text-secondary)]'}`}>
                                        {msgFn(notif.category)}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1.5">
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${isNew
                                            ? 'bg-[var(--accent-muted)] text-[var(--accent)] border border-[var(--border-accent)]'
                                            : 'bg-[var(--surface-2)] text-[var(--text-muted)]'
                                            }`}>
                                            {notif.category}
                                        </span>
                                        <span className="text-[10px] text-[var(--text-muted)]">
                                            {timeAgo(notif.createdAt)}
                                        </span>
                                    </div>
                                </div>

                                {/* New indicator dot */}
                                {isNew && (
                                    <div className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 mt-2 animate-pulse" />
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
}
