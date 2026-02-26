import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

type Notification = {
    _id: string;
    type: 'RatingReceived' | 'BadgeEarned' | 'SystemMessage' | 'FriendRequest';
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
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
                setNotifications(data.notifications);
            }
        } catch (e) {
            console.error('Failed to fetch notifications', e);
        } finally {
            setLoading(false);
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
            case 'RatingReceived': return '🔥';
            case 'BadgeEarned': return '🛡️';
            case 'SystemMessage': return '⚡';
            case 'FriendRequest': return '👋';
            default: return '🔔';
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    ref={dropdownRef}
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-14 md:top-auto md:bottom-20 left-4 md:left-24 w-80 max-w-[calc(100vw-32px)] card-elevated rounded-2xl z-50 overflow-hidden"
                >
                    <div className="p-4 border-b border-[var(--border)] flex justify-between items-center">
                        <h3 className="font-bold text-white text-sm">Notifications</h3>
                        {unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--accent)] text-white text-[10px] font-bold">
                                {unreadCount} New
                            </span>
                        )}
                    </div>

                    <div className="max-h-[350px] overflow-y-auto">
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
                                {notifications.map((notif) => (
                                    <div
                                        key={notif._id}
                                        className={`flex gap-3 p-4 border-b border-[var(--border-subtle)] hover:bg-white/[0.02] transition-colors ${!notif.read ? 'bg-[var(--accent-muted)]' : ''}`}
                                    >
                                        <div className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
                                            <span className="text-base">{getIcon(notif.type)}</span>
                                        </div>
                                        <div className="flex flex-col flex-1 min-w-0">
                                            <p className="text-sm font-bold text-white truncate">{notif.title}</p>
                                            <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5">{notif.message}</p>
                                            <span className="text-[10px] text-[var(--text-muted)] mt-2 font-medium">
                                                {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                                            </span>
                                        </div>
                                        {!notif.read && (
                                            <div className="w-2 h-2 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
