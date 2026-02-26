import { Dispatch, SetStateAction } from 'react';

type BlockedUsersProps = {
    user: any;
    setUser: Dispatch<SetStateAction<any>>;
};

export default function BlockedUsers({ user, setUser }: BlockedUsersProps) {
    const handleUnblock = async (userId: string) => {
        if (!confirm('Are you sure you want to unblock this user?')) return;
        try {
            const res = await fetch('/api/users/unblock', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetUserId: userId })
            });
            if (res.ok) {
                setUser({
                    ...user,
                    blocked_users: user.blocked_users.filter((u: any) => u._id !== userId)
                });
            } else {
                alert('Failed to unblock user');
            }
        } catch (e) {
            alert('Error unblocking user');
        }
    };

    if (!user.blocked_users || user.blocked_users.length === 0) return null;

    return (
        <div className="card rounded-2xl p-6 mt-5 border border-red-500/15">
            <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-white">
                <span className="text-red-400">🚫</span> Blocked Users
            </h2>
            <div className="flex flex-col gap-3">
                {user.blocked_users.map((blockedUser: any) => (
                    <div key={blockedUser._id} className="flex items-center justify-between bg-[var(--surface-0)] p-3 rounded-xl border border-[var(--border)]">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-[var(--surface-2)] flex items-center justify-center border border-white/10">
                                {blockedUser.profile_image_url ? (
                                    <img src={blockedUser.profile_image_url} alt={blockedUser.username} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-slate-500 font-bold">{blockedUser.username.charAt(0).toUpperCase()}</span>
                                )}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white leading-tight truncate max-w-[120px] md:max-w-[200px]">{blockedUser.display_name || blockedUser.username}</p>
                                <p className="text-xs text-slate-500 truncate max-w-[120px] md:max-w-[200px]">@{blockedUser.username}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => handleUnblock(blockedUser._id)}
                            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-300 transition-colors border border-white/10"
                        >
                            Unblock
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
