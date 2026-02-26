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
    return (
        <div className={`relative overflow-hidden min-h-[140px] md:min-h-[180px] w-full md:flex-1 ${side === 'left'
            ? 'rounded-t-2xl md:rounded-t-none md:rounded-l-2xl'
            : 'rounded-b-2xl md:rounded-b-none md:rounded-r-2xl'
            }`}>
            {profile.profile_image_url ? (
                <img
                    src={profile.profile_image_url}
                    alt={profile.username}
                    className="w-full h-full object-cover opacity-50 hover:opacity-80 transition-opacity duration-500 absolute inset-0 cursor-pointer"
                    onClick={() => onImageClick?.(profile)}
                />
            ) : (
                <div
                    className={`w-full h-full flex items-center justify-center text-5xl md:text-6xl font-black text-white/10 bg-[var(--surface-1)] absolute inset-0 cursor-pointer`}
                    onClick={() => onImageClick?.(profile)}
                >
                    {profile.username.charAt(0).toUpperCase()}
                </div>
            )}

            {/* 3-Dot Menu */}
            <div className={`absolute top-2 ${side === 'left' ? 'left-2' : 'right-2'} z-30`}>
                <button
                    onClick={(e) => toggleMenu(profile._id, e)}
                    className="p-2 rounded-full bg-black/40 backdrop-blur-md text-white/70 hover:text-white hover:bg-black/60 transition-all border border-white/10"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></svg>
                </button>

                {openMenuId === profile._id && (
                    <div className={`absolute top-full mt-2 ${side === 'left' ? 'left-0' : 'right-0'} w-36 card-elevated rounded-xl overflow-hidden z-40`}>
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

            <div className={`absolute bottom-0 w-full p-3 ${side === 'right' ? 'md:pl-8' : ''} bg-gradient-to-t from-black/80 to-transparent`}>
                <h2 className="text-sm md:text-lg font-bold text-white mb-0.5 drop-shadow-lg truncate">
                    {profile.display_name || profile.username}
                </h2>
                <div className="flex flex-wrap gap-x-2 gap-y-0.5 items-center text-[9px] md:text-[10px] text-white/80 font-medium mb-1 drop-shadow-md">
                    {profile.occupation && <span className="truncate max-w-[100px] md:max-w-[120px]">💼 {profile.occupation}</span>}
                    {profile.height && <span>📏 {profile.height}</span>}
                    {profile.looking_for && <span>🎯 {profile.looking_for.charAt(0).toUpperCase() + profile.looking_for.slice(1)}</span>}
                </div>
                <div className="flex gap-2 items-center text-xs text-slate-300 drop-shadow-md mt-1">
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/80 border border-white/15">
                        Lvl {profile.level}
                    </span>
                    {profile.age && <span className="text-slate-400 font-semibold">{profile.age} yr</span>}

                    {/* Badges Display */}
                    {profile.badges && profile.badges.length > 0 && (
                        <div className="flex items-center gap-1 border-l border-white/20 pl-2">
                            {profile.badges.slice(0, 3).map((b) => (
                                <span
                                    key={b.badge._id}
                                    title={b.badge.name}
                                    className="text-sm bg-black/20 rounded-full w-5 h-5 flex items-center justify-center border border-white/10"
                                >
                                    {b.badge.icon}
                                </span>
                            ))}
                            {profile.badges.length > 3 && (
                                <span className="text-[10px] text-white/50 font-bold ml-0.5">+{profile.badges.length - 3}</span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
