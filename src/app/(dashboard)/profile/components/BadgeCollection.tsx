import { HiTrophy } from 'react-icons/hi2';

type BadgeCollectionProps = {
    allBadges: any[];
    user: any;
};

export default function BadgeCollection({ allBadges, user }: BadgeCollectionProps) {
    return (
        <div className="card rounded-2xl p-6 mt-5">
            <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-white">
                <HiTrophy size={18} className="text-orange-400" /> Badge Collection
            </h2>
            {allBadges.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {allBadges.map((badge: any) => {
                        const earnedBadge = user.badges?.find((b: any) => b.badge._id === badge._id);
                        const isEarned = !!earnedBadge;

                        return (
                            <div
                                key={badge._id}
                                className={`relative p-4 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${isEarned
                                    ? 'bg-[var(--surface-2)] border-[var(--border-accent)] group hover:-translate-y-1'
                                    : 'bg-[var(--surface-0)] border-[var(--border)] opacity-50 grayscale'
                                    }`}
                            >
                                {!isEarned && (
                                    <div className="absolute top-2 right-2 text-[var(--text-muted)]">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                    </div>
                                )}
                                <span className={`text-4xl mb-2 ${isEarned ? 'group-hover:scale-110 transition-transform' : ''}`}>
                                    {badge.icon}
                                </span>
                                <h3 className={`font-black text-xs uppercase tracking-wider mb-1 ${isEarned ? 'text-white' : 'text-[var(--text-muted)]'}`}>
                                    {badge.name}
                                </h3>
                                <p className={`text-[9px] ${isEarned ? 'text-[var(--text-secondary)]' : 'text-[var(--text-muted)]'} max-w-[120px]`}>
                                    {badge.description}
                                </p>
                                <div className="mt-2 text-[8px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-0)] border border-[var(--border)] uppercase tracking-widest text-[var(--text-muted)]">
                                    {badge.rarity}
                                </div>
                                {isEarned && earnedBadge?.awardedAt && (
                                    <div className="absolute bottom-1 right-2 text-[8px] text-[var(--text-muted)] font-medium">
                                        {new Date(earnedBadge.awardedAt).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p className="text-sm text-[var(--text-muted)] italic">No badges exist in the system yet.</p>
            )}
        </div>
    );
}
