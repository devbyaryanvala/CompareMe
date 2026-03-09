import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HiChatAlt2, HiShieldExclamation, HiBan, HiUserAdd } from 'react-icons/hi';
import FollowListModal from './FollowListModal';

type HeroCardProps = {
    user: any;
    isPublicView?: boolean;
};

export default function HeroCard({ user, isPublicView = false }: HeroCardProps) {
    const router = useRouter();
    const [followStatus, setFollowStatus] = useState<'none' | 'following' | 'requested' | 'loading' | 'self'>('loading');
    const [listModalType, setListModalType] = useState<'followers' | 'following' | null>(null);

    useEffect(() => {
        if (isPublicView && user?._id) {
            checkFollowStatus(user._id);
        }
    }, [isPublicView, user]);

    const checkFollowStatus = async (targetId: string) => {
        setFollowStatus('loading');
        try {
            const res = await fetch(`/api/follow/status?targetId=${targetId}`);
            if (res.ok) {
                const data = await res.json();
                setFollowStatus(data.status); // 'none', 'following', 'requested', 'self'
            } else {
                setFollowStatus('none');
            }
        } catch (error) {
            setFollowStatus('none');
        }
    };

    const handleFollowAction = async () => {
        if (!user || followStatus === 'loading' || followStatus === 'self') return;

        try {
            if (followStatus === 'following' || followStatus === 'requested') {
                setFollowStatus('loading');
                const res = await fetch('/api/follow/unfollow', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ targetId: user._id })
                });
                if (res.ok) setFollowStatus('none');
            } else {
                setFollowStatus('loading');
                const res = await fetch('/api/follow/request', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ receiverId: user._id })
                });
                if (res.ok) {
                    const data = await res.json();
                    setFollowStatus(data.status);
                } else {
                    setFollowStatus('none');
                }
            }
        } catch (error) {
            console.error('Follow action failed');
            setFollowStatus('none');
        }
    };

    return (
        <div className="card rounded-2xl p-8 relative overflow-hidden flex flex-col items-center">
            {/* Profile Image */}
            <div
                className="w-28 h-28 rounded-full overflow-hidden mb-5 ring-2 ring-[var(--border)]"
                style={{ background: 'var(--surface-2)' }}
            >
                {user.profile_image_url ? (
                    <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-black text-[var(--text-muted)]">
                        {(user.display_name || user.username)?.charAt(0).toUpperCase()}
                    </div>
                )}
            </div>

            {/* Name & Username */}
            <h1 className="text-2xl font-black text-white mb-1">
                {user.display_name || user.username}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mb-4">@{user.username}</p>

            {/* Followers & Following Counts */}
            <div className="flex items-center gap-6 mb-5 text-sm font-bold">
                <button
                    onClick={() => setListModalType('followers')}
                    className="flex flex-col items-center hover:opacity-80 transition-opacity"
                >
                    <span className="text-white text-lg">{user.followers_count || 0}</span>
                    <span className="text-[var(--text-muted)] text-[10px] uppercase tracking-wider">Followers</span>
                </button>
                <div className="w-px h-8 bg-[var(--border)]" />
                <button
                    onClick={() => setListModalType('following')}
                    className="flex flex-col items-center hover:opacity-80 transition-opacity"
                >
                    <span className="text-white text-lg">{user.following_count || 0}</span>
                    <span className="text-[var(--text-muted)] text-[10px] uppercase tracking-wider">Following</span>
                </button>
            </div>

            {/* Bio */}
            {user.bio && (
                <p className="text-sm text-[var(--text-secondary)] text-center max-w-md mb-5 leading-relaxed">
                    {user.bio}
                </p>
            )}

            {/* Badges */}
            {user.badges && user.badges.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-5">
                    {user.badges.map((b: any) => (
                        <div key={b.badge._id} title={b.badge.description} className="flex items-center gap-2 px-3 py-1.5 bg-[var(--surface-2)] rounded-full border border-[var(--border)] cursor-help hover:border-[var(--surface-3)] transition-colors">
                            <span className="text-base">{b.badge.icon}</span>
                            <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">{b.badge.name}</span>
                        </div>
                    ))}
                </div>
            )}

            {isPublicView && followStatus !== 'self' && (
                <div className="flex flex-col w-full max-w-sm gap-2 mt-2">
                    <div className="flex gap-2 w-full">
                        <button
                            disabled={followStatus === 'loading'}
                            onClick={handleFollowAction}
                            className={`flex-[2] py-2.5 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${followStatus === 'following' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                                : followStatus === 'requested' ? 'bg-slate-500/20 text-slate-300 border border-slate-500/30 hover:bg-slate-500/30'
                                    : 'bg-[var(--accent)] text-white shadow-[0_0_20px_rgba(var(--accent-rgb),0.3)] hover:brightness-110'
                                }`}
                        >
                            {followStatus === 'loading' ? (
                                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            ) : followStatus === 'following' ? 'Following' : followStatus === 'requested' ? 'Requested' : (
                                <><HiUserAdd size={18} /> Follow</>
                            )}
                        </button>

                        <button
                            onClick={() => router.push('/messages')}
                            className="flex-1 py-2.5 bg-[#ffffff08] hover:bg-[#ffffff12] text-white text-sm font-bold rounded-xl transition-all border border-white/5 flex items-center justify-center gap-2"
                        >
                            <HiChatAlt2 size={18} /> Message
                        </button>
                    </div>

                    <div className="flex gap-2 w-full mt-2">
                        <button className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-xl transition-all border border-red-500/20 flex items-center justify-center gap-1.5">
                            <HiBan size={16} /> Block
                        </button>
                        <button className="flex-1 py-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-500 text-xs font-bold rounded-xl transition-all border border-yellow-500/20 flex items-center justify-center gap-1.5">
                            <HiShieldExclamation size={16} /> Report
                        </button>
                    </div>
                </div>
            )}

            {!isPublicView && (
                <Link
                    href="/profile/edit"
                    className="px-6 py-2.5 card rounded-xl text-sm font-semibold text-[var(--accent)] hover:text-white hover:bg-[var(--accent-muted)] transition-all border border-[var(--border-accent)]"
                >
                    Edit Profile
                </Link>
            )}

            <FollowListModal
                isOpen={!!listModalType}
                onClose={() => setListModalType(null)}
                userId={user._id}
                type={listModalType || 'followers'}
                isOwnProfile={!isPublicView}
            />
        </div>
    );
}
