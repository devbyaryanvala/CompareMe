import { motion } from 'framer-motion';

type TierGroupProps = {
    tier: string;
    groupedUsers: Record<string, any[]>;
    getTierStyle: (tier: string) => any;
};

export default function TierGroup({ tier, groupedUsers, getTierStyle }: TierGroupProps) {
    const tierUsers = groupedUsers[tier];
    if (!tierUsers || tierUsers.length === 0) return null;
    const style = getTierStyle(tier);

    // Skip top 3 if they are in this tier
    const displayedUsers = tierUsers.filter(u => u.rank > 3);
    if (displayedUsers.length === 0) return null;

    return (
        <motion.div
            key={tier}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            className="card rounded-3xl overflow-hidden border-2"
            style={{ borderColor: style.border }}
        >
            <div className="px-6 py-4 flex items-center gap-3 border-b border-white/5" style={{ background: `linear-gradient(90deg, ${style.bg}, transparent)` }}>
                <span className="text-2xl drop-shadow-md">{style.icon}</span>
                <h2 className="text-xl font-black uppercase tracking-widest text-shadow-sm" style={{ color: style.color }}>{tier} Class</h2>
            </div>

            <div className="divide-y divide-white/5">
                {/* Header */}
                <div className="grid grid-cols-12 gap-3 px-6 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em] bg-black/20">
                    <div className="col-span-2 md:col-span-1 text-center">Rank</div>
                    <div className="col-span-7 md:col-span-6">Player</div>
                    <div className="col-span-3 md:col-span-5 text-right">Power Level</div>
                </div>

                {displayedUsers.map((user) => (
                    <div key={user._id} className="grid grid-cols-12 gap-3 items-center px-6 py-4 hover:bg-white/[0.04] transition-colors group">
                        <div className="col-span-2 md:col-span-1 text-center font-bold text-slate-400 text-sm group-hover:text-white transition-colors">
                            #{user.rank}
                        </div>

                        <div className="col-span-7 md:col-span-6 flex items-center gap-4">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full overflow-hidden border-2 border-transparent group-hover:border-white/20 transition-all">
                                {user.profile_image_url ? (
                                    <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-[var(--surface-2)] flex items-center justify-center font-black text-slate-500 text-xs">
                                        {user.username.substring(0, 2).toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <div className="truncate">
                                <p className="font-bold text-white text-sm md:text-base truncate">{user.display_name || user.username}</p>
                                <p className="text-[10px] md:text-xs font-semibold" style={{ color: style.color }}>@{user.username}</p>
                            </div>
                        </div>

                        <div className="col-span-3 md:col-span-5 text-right flex flex-col md:flex-row md:items-center justify-end md:gap-6">
                            <div className="hidden md:flex flex-col items-end">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Lvl</span>
                                <span className="text-sm font-black text-slate-300">{user.level}</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-sm md:text-lg font-black font-mono leading-none" style={{ color: style.color }}>{user.xp.toLocaleString()}</span>
                                <span className="text-[8px] md:text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-1">XP</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}
