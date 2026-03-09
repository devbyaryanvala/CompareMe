import React from 'react';

type UserProfile = {
    _id: string;
    username: string;
    display_name?: string;
    age?: number;
    gender?: string;
    bio?: string;
    profile_image_url?: string;
    location?: string;
    occupation?: string;
    hobbies?: string;
    looking_for?: string;
    height?: string;
    level: number;
    badges?: Array<{
        badge: { _id: string; name: string; icon: string; rarity: string; text?: string };
        awardedAt: string;
    }>;
};

type ProfileCardProps = {
    profile: UserProfile;
    side: 'left' | 'right';
    openMenuId: string | null;
    toggleMenu: (userId: string, e: React.MouseEvent) => void;
    openReportModal: (userId: string) => void;
    handleBlock: (userId: string) => Promise<void>;
    blockingId: string | null;
    onImageClick?: (profile: UserProfile) => void;
};

export default function ProfileCard({
    profile,
    side,
    openMenuId,
    toggleMenu,
    openReportModal,
    handleBlock,
    blockingId,
    onImageClick
}: ProfileCardProps) {
    const glowClass = side === 'left' ? 'glow-left' : 'glow-right';
    const accentColor = side === 'left' ? 'var(--accent-left)' : 'var(--accent-right)';

    return (
        <div className={`relative flex flex-col items-center p-3 md:p-5 rounded-2xl bg-[var(--card-bg)] ${glowClass} w-full`}>
            {/* 3-Dot Menu */}
            <div className="absolute top-2 right-2 z-30">
                <button
                    onClick={(e) => toggleMenu(profile._id, e)}
                    className="p-1.5 rounded-full bg-white/5 text-white/50 hover:text-white hover:bg-white/10 transition-all"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
                </button>

                {openMenuId === profile._id && (
                    <div className="absolute top-full mt-2 right-0 w-36 card-elevated rounded-xl overflow-hidden z-40">
                        <button
                            onClick={() => openReportModal(profile._id)}
                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 hover:text-white transition-colors flex items-center gap-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
                            Report User
                        </button>
                        <div className="h-px bg-[var(--border)] w-full" />
                        <button
                            onClick={() => handleBlock(profile._id)}
                            disabled={blockingId === profile._id}
                            className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-500/10 hover:text-red-400 transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="m4.9 4.9 14.2 14.2" /></svg>
                            {blockingId === profile._id ? 'Blocking...' : 'Block User'}
                        </button>
                    </div>
                )}
            </div>

            {/* Circular Avatar */}
            <div
                className="w-14 h-14 md:w-20 md:h-20 rounded-full overflow-hidden cursor-pointer mb-2"
                style={{ border: `2px solid ${accentColor}` }}
                onClick={() => onImageClick?.(profile)}
            >
                {profile.profile_image_url ? (
                    <img
                        src={profile.profile_image_url}
                        alt={profile.username}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg md:text-2xl font-black text-white/30 bg-[var(--surface-2)]">
                        {profile.username.charAt(0).toUpperCase()}
                    </div>
                )}
            </div>

            {/* Display Name */}
            <h2 className="text-xs md:text-base font-bold text-white mb-2 truncate max-w-full">
                {profile.display_name || profile.username}
            </h2>

            {/* Stats Row */}
            <div className="flex items-center gap-2 md:gap-4 text-center mb-2">
                <div>
                    <div className="text-xs md:text-sm font-bold text-white">{profile.level}</div>
                    <div className="text-[8px] md:text-[10px] text-[var(--text-muted)]">Score</div>
                </div>
                <div className="w-px h-4 md:h-5 bg-[var(--border)]" />
                <div>
                    <div className="text-xs md:text-sm font-bold text-white">#{Math.floor(Math.random() * 100) + 1}</div>
                    <div className="text-[8px] md:text-[10px] text-[var(--text-muted)]">Rank</div>
                </div>
                <div className="w-px h-4 md:h-5 bg-[var(--border)]" />
                <div>
                    <div className="text-xs md:text-sm font-bold text-white">{profile.badges?.length || 0}</div>
                    <div className="text-[8px] md:text-[10px] text-[var(--text-muted)]">Wins</div>
                </div>
            </div>

            {/* Stats Button */}
            <button
                className="text-[10px] md:text-xs font-semibold px-3 py-1 rounded-lg transition-colors"
                style={{ color: accentColor, background: `${accentColor}15` }}
                onClick={() => onImageClick?.(profile)}
            >
                Stats ›
            </button>
        </div>
    );
}
