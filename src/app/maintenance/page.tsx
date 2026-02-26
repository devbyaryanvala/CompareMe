'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function MaintenancePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const res = await fetch('/api/settings');
                if (res.ok) {
                    const data = await res.json();
                    if (!data.settings?.maintenanceMode) {
                        router.push('/browse');
                    }
                }
            } catch (err) {
                console.error('Error checking maintenance status', err);
            } finally {
                setLoading(false);
            }
        };
        checkStatus();

        const interval = setInterval(checkStatus, 30000);
        return () => clearInterval(interval);
    }, [router]);

    if (loading) return null;

    return (
        <div className="min-h-screen bg-[var(--surface-0)] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
            {/* Background Orbs */}
            <div className="orb orb-violet w-[400px] h-[400px] absolute top-[-15%] left-[-10%]" style={{ animationDelay: '0s' }} />
            <div className="orb orb-cyan w-[300px] h-[300px] absolute bottom-[-10%] right-[-5%]" style={{ animationDelay: '4s' }} />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-intense neon-border-violet p-10 rounded-2xl max-w-md relative overflow-hidden"
            >
                {/* Top neon line */}
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

                {/* Warning Icon */}
                <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                    style={{
                        background: 'rgba(245,158,11,0.08)',
                        border: '1px solid rgba(245,158,11,0.2)',
                        boxShadow: '0 0 20px rgba(245,158,11,0.1)',
                    }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500">
                        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                        <line x1="12" y1="9" x2="12" y2="13" />
                        <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                </motion.div>

                <h1 className="text-3xl font-black text-white mb-3 tracking-tight">
                    System Updating
                </h1>
                <p className="text-slate-400 mb-8 text-sm leading-relaxed">
                    CompareME is currently undergoing scheduled maintenance to bring you a better experience. We&apos;ll be back online shortly!
                </p>

                {/* Auto-reconnect badge */}
                <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400 px-4 py-2 rounded-full"
                    style={{
                        background: 'rgba(245,158,11,0.08)',
                        border: '1px solid rgba(245,158,11,0.15)',
                    }}
                >
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    Auto-reconnecting...
                </div>
            </motion.div>

            <a href="/login" className="mt-8 text-xs text-slate-600 hover:text-slate-400 transition-colors">
                Admin Login
            </a>
        </div>
    );
}
