import { motion } from 'framer-motion';

type PodiumProps = {
    top3: any[];
    getTierStyle: (tier: string) => any;
};

export default function Podium({ top3, getTierStyle }: PodiumProps) {
    if (!top3 || top3.length === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-end justify-center gap-3 md:gap-6 mb-12 px-2"
        >
            {[top3[1], top3[0], top3[2]].filter(Boolean).map((user, displayIdx) => {
                const actualRank = displayIdx === 0 ? 1 : displayIdx === 1 ? 0 : 2;
                const style = getTierStyle(user.tier);
                const isFirst = actualRank === 0;

                return (
                    <motion.div
                        key={user._id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + displayIdx * 0.1 }}
                        className={`flex flex-col items-center card rounded-t-3xl rounded-b-xl border-t-4 border-b-0 p-4 md:p-6 ${isFirst ? 'pb-8 md:pb-10 -mt-8 z-10' : 'pb-6 md:pb-8 opacity-90'} relative overflow-hidden`}
                        style={{
                            borderTopColor: style.color,
                            background: `linear-gradient(to bottom, ${style.bg}, transparent)`,
                            boxShadow: `0 8px 30px rgba(0,0,0,0.3)`,
                            width: isFirst ? '170px' : '140px',
                        }}
                    >
                        <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-white/10 to-transparent mix-blend-overlay" />

                        <span className="text-3xl md:text-4xl mb-3 drop-shadow-md">{style.icon}</span>

                        <div
                            className={`${isFirst ? 'w-20 h-20 md:w-24 md:h-24' : 'w-14 h-14 md:w-16 md:h-16'} rounded-full overflow-hidden border-4 mb-4 relative z-10`}
                            style={{ borderColor: style.color }}
                        >
                            {user.profile_image_url ? (
                                <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full bg-[var(--surface-2)] flex items-center justify-center font-black text-slate-400 text-xl">
                                    {user.username.substring(0, 2).toUpperCase()}
                                </div>
                            )}
                        </div>

                        <p className={`font-black text-white text-center leading-tight truncate w-full px-2 ${isFirst ? 'text-base md:text-lg' : 'text-sm'}`}>
                            {user.display_name || user.username}
                        </p>
                        <p className="text-[10px] text-white/50 font-bold mt-1 uppercase tracking-wider">{user.tier} TIER</p>

                        <div className="mt-4 pt-4 border-t border-white/10 w-full text-center relative z-10">
                            <p className="font-black text-xl md:text-2xl" style={{ color: style.color }}>{user.xp.toLocaleString()}</p>
                            <p className="text-[9px] text-slate-500 font-bold tracking-[0.2em] uppercase mt-0.5">Power</p>
                        </div>
                    </motion.div>
                );
            })}
        </motion.div>
    );
}
