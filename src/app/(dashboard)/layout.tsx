'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NotificationsDropdown from '@/components/ui/NotificationsDropdown';

const navItems = [
    { href: '/browse', label: 'Arena', icon: '⚔️' },
    { href: '/notifications', label: 'Alerts', icon: 'bell' },
    { href: '/leaderboard', label: 'Ranks', icon: '🏆' },
    { href: '/profile', label: 'Profile', icon: '👤' },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    const [isAdmin, setIsAdmin] = useState(false);
    const [loadingAuth, setLoadingAuth] = useState(true);
    const [settings, setSettings] = useState<any>(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

    const fetchUnreadCount = async () => {
        try {
            const res = await fetch('/api/notifications/count');
            if (res.ok) {
                const data = await res.json();
                setUnreadCount(data.count);
            }
        } catch (err) {
            /* silent */
        }
    };

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const [authRes, settingsRes] = await Promise.all([
                    fetch('/api/auth/me'),
                    fetch('/api/settings')
                ]);

                let parsedSettings = null;
                if (settingsRes.ok) {
                    parsedSettings = await settingsRes.json();
                    setSettings(parsedSettings.settings);
                }

                if (authRes.ok) {
                    const data = await authRes.json();
                    const userIsAdmin = data.user?.role === 'admin';
                    setIsAdmin(userIsAdmin);

                    if (parsedSettings?.settings?.maintenanceMode && !userIsAdmin) {
                        router.push('/maintenance');
                        return;
                    }

                    if (userIsAdmin) {
                        if (!pathname.startsWith('/admin') && !pathname.startsWith('/profile')) {
                            router.push('/admin');
                        }
                    } else {
                        if (pathname.startsWith('/admin')) {
                            router.push('/browse');
                        }
                    }
                } else {
                    router.push('/login');
                }
            } catch (err) {
                console.error("Layout auth check failed", err);
            } finally {
                setLoadingAuth(false);
            }
        };

        checkAuth();
    }, [router]);

    useEffect(() => {
        fetchUnreadCount();
    }, [pathname]);

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        router.refresh();
    };

    if (loadingAuth) {
        return (
            <div className="min-h-screen bg-[var(--surface-0)] flex justify-center items-center">
                <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--surface-0)] text-[var(--foreground)] flex">
            {/* ─── Desktop Sidebar ─── */}
            <aside className={`hidden md:flex flex-col fixed top-0 left-0 h-screen z-50 transition-all duration-300 ${sidebarOpen ? 'w-56' : 'w-20'} bg-[var(--surface-1)] border-r border-[var(--border)]`}>
                {/* Logo */}
                <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
                    <AnimatePresence mode="wait">
                        {sidebarOpen && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-xl font-black gradient-text-animated"
                            >
                                CompareME
                            </motion.span>
                        )}
                    </AnimatePresence>
                    <button
                        onClick={() => setSidebarOpen(p => !p)}
                        className="p-2 rounded-lg hover:bg-white/5 text-[var(--text-muted)] hover:text-white transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Nav Links */}
                <nav className="flex-1 py-6 px-3 space-y-1">
                    {!isAdmin && navItems.map(item => {
                        const isNotifications = item.href === '/notifications';
                        const isActive = pathname === item.href || (item.href === '/profile' && pathname.startsWith('/profile'));

                        const innerContent = (
                            <div className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${isActive || (isNotifications && isNotificationsOpen)
                                ? 'bg-[var(--accent-muted)] text-white'
                                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/[0.03]'
                                }`}>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[55%] bg-[var(--accent)] rounded-r-full"
                                    />
                                )}
                                <span className="text-lg relative">
                                    {item.icon === 'bell' ? (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                                                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                                            </svg>
                                            {unreadCount > 0 && (
                                                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 flex items-center justify-center px-1 bg-red-500 text-white text-[9px] font-black rounded-full">
                                                    {unreadCount > 99 ? '99+' : unreadCount}
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        item.icon
                                    )}
                                </span>
                                <AnimatePresence mode="wait">
                                    {sidebarOpen && (
                                        <motion.span
                                            initial={{ opacity: 0, width: 0 }}
                                            animate={{ opacity: 1, width: 'auto' }}
                                            exit={{ opacity: 0, width: 0 }}
                                            className="text-sm font-semibold whitespace-nowrap overflow-hidden"
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </div>
                        );

                        if (isNotifications) {
                            return (
                                <button
                                    key={item.href}
                                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                    className="w-full text-left focus:outline-none"
                                >
                                    {innerContent}
                                </button>
                            );
                        }

                        return (
                            <Link key={item.href} href={item.href}>
                                {innerContent}
                            </Link>
                        );
                    })}

                    {isAdmin && (
                        <Link href="/admin">
                            <div className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 relative ${pathname.startsWith('/admin')
                                ? 'bg-[var(--accent-muted)] text-white'
                                : 'text-[var(--text-muted)] hover:text-white hover:bg-white/[0.03]'
                                }`}>
                                {pathname.startsWith('/admin') && (
                                    <motion.div
                                        layoutId="activeNav"
                                        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[55%] bg-[var(--accent)] rounded-r-full"
                                    />
                                )}
                                <span className="text-lg">🛡️</span>
                                <AnimatePresence mode="wait">
                                    {sidebarOpen && (
                                        <motion.span
                                            initial={{ opacity: 0, width: 0 }}
                                            animate={{ opacity: 1, width: 'auto' }}
                                            exit={{ opacity: 0, width: 0 }}
                                            className="text-sm font-bold whitespace-nowrap overflow-hidden"
                                        >
                                            Admin
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </div>
                        </Link>
                    )}
                </nav>

                {/* Logout */}
                <div className="p-3 border-t border-[var(--border)]">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-[var(--text-muted)] hover:text-red-400 hover:bg-red-500/5 transition-all duration-200"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <AnimatePresence mode="wait">
                            {sidebarOpen && (
                                <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    className="text-sm font-medium whitespace-nowrap overflow-hidden"
                                >
                                    Logout
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </aside>

            {/* ─── Main Content Area ─── */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'md:ml-56' : 'md:ml-20'}`}>
                {/* Broadcast Banner */}
                {settings?.broadcastActive && settings.broadcastMessage && (
                    <div className="bg-[var(--accent)] text-white px-4 py-2.5 text-center text-sm font-semibold flex items-center justify-center gap-2 z-40">
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        {settings.broadcastMessage}
                    </div>
                )}

                {/* Page Content */}
                <main className="flex-1 w-full max-w-6xl mx-auto p-3 md:p-6">
                    {children}
                </main>
            </div>

            {/* ─── Mobile Bottom Tab Bar ─── */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--surface-1)] border-t border-[var(--border)] px-2 py-2">
                <div className="flex items-center justify-around">
                    {!isAdmin && navItems.map(item => {
                        const isNotifications = item.href === '/notifications';
                        const isActive = pathname === item.href || (item.href === '/profile' && pathname.startsWith('/profile'));

                        const innerContent = (
                            <div className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all relative ${isActive || (isNotifications && isNotificationsOpen)
                                ? 'text-white'
                                : 'text-[var(--text-muted)]'
                                }`}>
                                <span className="text-xl relative">
                                    {item.icon === 'bell' ? (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                                                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                                            </svg>
                                            {unreadCount > 0 && (
                                                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 flex items-center justify-center px-1 bg-red-500 text-white text-[9px] font-black rounded-full">
                                                    {unreadCount > 99 ? '99+' : unreadCount}
                                                </span>
                                            )}
                                        </>
                                    ) : (
                                        item.icon
                                    )}
                                </span>
                                <span className="text-[10px] font-semibold">{item.label}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="mobileNav"
                                        className="absolute bottom-0 w-8 h-[2px] bg-[var(--accent)] rounded-full"
                                    />
                                )}
                            </div>
                        );

                        if (isNotifications) {
                            return (
                                <button
                                    key={item.href}
                                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                                    className="focus:outline-none"
                                >
                                    {innerContent}
                                </button>
                            );
                        }

                        return (
                            <Link key={item.href} href={item.href}>
                                {innerContent}
                            </Link>
                        );
                    })}

                    {isAdmin && (
                        <Link href="/admin">
                            <div className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl ${pathname.startsWith('/admin') ? 'text-white' : 'text-[var(--text-muted)]'}`}>
                                <span className="text-xl">🛡️</span>
                                <span className="text-[10px] font-bold">Admin</span>
                            </div>
                        </Link>
                    )}

                    <button
                        onClick={handleLogout}
                        className="flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-[var(--text-muted)] hover:text-red-400 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span className="text-[10px] font-medium">Exit</span>
                    </button>
                </div>
            </nav>

            <NotificationsDropdown
                isOpen={isNotificationsOpen}
                onClose={() => setIsNotificationsOpen(false)}
                unreadCount={unreadCount}
                onRead={() => setUnreadCount(0)}
            />
        </div>
    );
}
