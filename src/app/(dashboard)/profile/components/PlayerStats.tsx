import { motion } from 'framer-motion';
import { HiLightningBolt } from 'react-icons/hi';

type PlayerStatsProps = {
    user: any;
    xpProgress: number;
};

export default function PlayerStats({ user, xpProgress }: PlayerStatsProps) {
    return (
        <div className="card rounded-2xl p-6">
            <h2 className="text-base font-bold mb-5 flex items-center gap-2 text-white">
                <HiLightningBolt size={18} className="text-[var(--accent-secondary)]" /> Player Stats
            </h2>

            <div className="space-y-5">
                {/* XP Bar */}
                <div>
                    <div className="flex justify-between text-xs mb-2">
                        <span className="text-[var(--text-muted)] font-semibold">Level {user.level}</span>
                        <span className="text-[var(--accent)] font-bold">{user.xp} XP</span>
                    </div>
                    <div className="h-2.5 bg-[var(--surface-2)] rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${xpProgress}%` }}
                            transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                            className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)]"
                        />
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1.5 text-right font-medium">
                        {10 - (user.xp % 10)} XP to Level {user.level + 1}
                    </p>
                </div>

                {/* Quick Stats */}
                <div className="flex gap-3">
                    <div className="flex-1 bg-[var(--surface-2)] rounded-xl p-4 text-center border border-[var(--border)]">
                        <p className="text-[10px] text-[var(--text-muted)] mb-1 font-semibold uppercase tracking-wider">Rank</p>
                        <p className="text-xl font-black text-white">—</p>
                    </div>
                    <div className="flex-1 bg-[var(--surface-2)] rounded-xl p-4 text-center border border-[var(--border)]">
                        <p className="text-[10px] text-[var(--text-muted)] mb-1 font-semibold uppercase tracking-wider">Ratings</p>
                        <p className="text-xl font-black text-white">—</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
