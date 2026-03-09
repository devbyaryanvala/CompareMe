import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { HiFire, HiShieldCheck, HiLightningBolt } from 'react-icons/hi';
import { formatDistanceToNow } from 'date-fns';

type Notification = {
    _id: string;
    type: 'RatingReceived' | 'BadgeEarned' | 'SystemMessage' | 'FriendRequest';
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    metadata?: any;
    status?: 'pending' | 'accepted' | 'rejected' | 'accept' | 'reject';
};

export default function NotificationsDropdown({
    isOpen,
    onClose,
    unreadCount,
    onRead
}: {
    isOpen: boolean;
    onClose: () => void;
    unreadCount: number;
    onRead: () => void;
}) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            fetchNotifications();
            markAsRead();
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/notifications');
            if (res.ok) {
                const data = await res.json();
                setNotifications(data.notifications.map((n: any) => ({
                    ...n,
                    status: n.type === 'FriendRequest' ? (n.metadata?.request_status || 'pending') : undefined
                })));
            }
        } catch (e) {
            console.error('Failed to fetch notifications', e);
        } finally {
            setLoading(false);
        }
    };

    const handleFollowRequest = async (requestId: string, action: 'accept' | 'reject', index: number) => {
        try {
            const res = await fetch(`/api/follow/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId })
            });

            if (res.ok) {
                // Optimistically update the single notification's status
                setNotifications(prev => prev.map((n, i) =>
                    i === index ? { ...n, status: `${action}ed` as any } : n
                ));
            }
        } catch (error) {
            console.error(`Failed to ${action} follow request`, error);
        }
    };

    const markAsRead = async () => {
        if (unreadCount === 0) return;
        try {
            await fetch('/api/notifications/read', { method: 'PUT' });
            onRead();
        } catch (e) {
            console.error('Failed to mark read', e);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'RatingReceived': return <HiFire size={16} className="text-orange-400" />;
            case 'BadgeEarned': return <HiShieldCheck size={16} className="text-purple-400" />;
            case 'SystemMessage': return <HiLightningBolt size={16} className="text-yellow-400" />;
            case 'FriendRequest': return '👋';
            default: return '🔔';
        }
    };

    const getProfileId = (notif: Notification) => {
        if (notif.type === 'FriendRequest') return notif.metadata?.sender_id;
        if (notif.metadata?.follower_id) return notif.metadata.follower_id;
        if (notif.metadata?.accepted_by) return notif.metadata.accepted_by;
        return null;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                    />

                    {/* Side Drawer Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 bottom-0 w-full md:w-[400px] bg-[var(--background)] border-l border-[var(--border)] z-[101] shadow-2xl flex flex-col"
                    >
                        <div className="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--surface-1)]">
                            <h3 className="font-bold text-white text-lg">Notifications</h3>
                            <div className="flex items-center gap-3">
                                {unreadCount > 0 && (
                                    <span className="px-2.5 py-1 rounded-full bg-[var(--accent)] text-white text-xs font-bold">
                                        {unreadCount} New
                                    </span>
                                )}
                                <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-[var(--text-muted)] hover:text-white transition-colors">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"></path></svg>
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {loading ? (
                                <div className="flex justify-center items-center py-10">
                                    <div className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="text-center py-10 text-[var(--text-muted)] text-sm">
                                    No notifications yet. <br />Get out there and rate someone!
                                </div>
                            ) : (
                                <div className="flex flex-col">
                                    {notifications.map((notif, index) => {
                                        const profileId = getProfileId(notif);
                                        return (
                                            <Link
                                                key={notif._id}
                                                href={profileId ? `/profile/${profileId}` : '#'}
                                                onClick={(e) => {
                                                    if (!profileId) e.preventDefault();
                                                }}
                                                className={`flex gap-3 p-4 border-b border-[var(--border-subtle)] hover:bg-white/[0.02] transition-colors ${!notif.read ? 'bg-[var(--accent-muted)]' : ''}`}
                                            >
                                                <div className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
                                                    <span className="text-base">{getIcon(notif.type)}</span>
                                                </div>
                                                <div className="flex flex-col flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-white truncate hover:underline underline-offset-2">
                                                        {notif.type === 'FriendRequest' ? 'New Follow Request' : notif.title}
                                                    </p>
                                                    <p className={`text-xs mt-0.5 ${notif.type === 'FriendRequest' ? 'text-white/90' : 'text-[var(--text-secondary)] line-clamp-2'}`}>
                                                        {notif.type === 'FriendRequest' ? (
                                                            <span>Tap to view their profile.</span>
                                                        ) : notif.message}
                                                    </p>

                                                    {/* Action Buttons for Follow Requests */}
                                                    {notif.type === 'FriendRequest' && notif.status === 'pending' && notif.metadata?.request_id && (
                                                        <div className="flex gap-2 mt-3 cursor-default" onClick={(e) => e.preventDefault()}>
                                                            <button
                                                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleFollowRequest(notif.metadata.request_id, 'accept', index); }}
                                                                className="flex-1 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-bold py-1.5 rounded-lg transition-colors cursor-pointer"
                                                            >
                                                                Accept
                                                            </button>
                                                            <button
                                                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleFollowRequest(notif.metadata.request_id, 'reject', index); }}
                                                                className="flex-1 bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-1.5 rounded-lg transition-colors cursor-pointer"
                                                            >
                                                                Decline
                                                            </button>
                                                        </div>
                                                    )}

                                                    {/* Status Badges */}
                                                    {notif.type === 'FriendRequest' && (notif.status === 'accept' || notif.status === 'accepted') && (
                                                        <div className="mt-2 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded w-fit border border-emerald-500/20">
                                                            Accepted
                                                        </div>
                                                    )}
                                                    {notif.type === 'FriendRequest' && (notif.status === 'reject' || notif.status === 'rejected') && (
                                                        <div className="mt-2 text-[10px] font-bold text-slate-400 bg-slate-500/10 px-2 py-1 rounded w-fit border border-slate-500/20">
                                                            Declined
                                                        </div>
                                                    )}

                                                    <span className="text-[10px] text-[var(--text-muted)] mt-2 font-medium">
                                                        {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                                                    </span>
                                                </div>
                                                {!notif.read && (
                                                    <div className="w-2 h-2 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
