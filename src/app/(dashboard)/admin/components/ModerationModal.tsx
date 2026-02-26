export default function ModerationModal({
    moderatingUser,
    setModeratingUser,
    handleStatusChange,
    handleStatsUpdate,
    handleProfileWipe,
    badges,
    awardingBadgeParams,
    setAwardingBadgeParams,
    handleAwardBadge
}: {
    moderatingUser: any;
    setModeratingUser: (user: any) => void;
    handleStatusChange: (id: string, status: string) => void;
    handleStatsUpdate: (id: string, xp: number, level: number) => void;
    handleProfileWipe: (id: string) => void;
    badges: any[];
    awardingBadgeParams: any;
    setAwardingBadgeParams: (data: any) => void;
    handleAwardBadge: () => void;
}) {
    if (!moderatingUser) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                <button
                    onClick={() => setModeratingUser(null)}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>

                <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <span className="text-purple-400">Moderate:</span> {moderatingUser.username}
                </h3>
                <p className="text-gray-400 text-sm mb-6 border-b border-gray-800 pb-4">
                    Take administrative action on this user's account.
                </p>

                <div className="space-y-6">
                    {/* Status Control */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Account Status</label>
                        <div className="flex gap-2">
                            {['active', 'suspended', 'banned'].map((status) => (
                                <button
                                    key={status}
                                    onClick={() => handleStatusChange(moderatingUser._id, status)}
                                    className={`flex-1 py-2 text-sm font-bold rounded capitalize border transition-colors ${moderatingUser.status === status
                                        ? status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/50'
                                            : status === 'suspended' ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                                                : 'bg-red-500/20 text-red-400 border-red-500/50'
                                        : 'bg-gray-800 text-gray-400 border-gray-700 hover:bg-gray-700'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Stats Control */}
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Manual Stats Override</label>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-gray-500 block mb-1">Level</label>
                                <input
                                    id="mod-level"
                                    type="number"
                                    defaultValue={moderatingUser.level}
                                    className="w-full bg-gray-950 border border-gray-800 rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 block mb-1">XP</label>
                                <input
                                    id="mod-xp"
                                    type="number"
                                    defaultValue={moderatingUser.xp}
                                    className="w-full bg-gray-950 border border-gray-800 rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                                />
                            </div>
                        </div>
                        <button
                            onClick={() => handleStatsUpdate(
                                moderatingUser._id,
                                parseInt((document.getElementById('mod-xp') as HTMLInputElement).value),
                                parseInt((document.getElementById('mod-level') as HTMLInputElement).value)
                            )}
                            className="w-full mt-3 bg-gray-800 hover:bg-gray-700 text-white font-medium py-2 rounded transition-colors text-sm"
                        >
                            Force Update Stats
                        </button>
                    </div>

                    {/* Badges Control */}
                    <div className="pt-4 border-t border-gray-800">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Award Badge</label>
                        <div className="flex gap-2">
                            <select
                                className="flex-1 bg-gray-950 border border-gray-800 rounded px-3 py-2 text-white focus:outline-none focus:border-purple-500 text-sm"
                                onChange={(e) => setAwardingBadgeParams({ userId: moderatingUser._id, badgeId: e.target.value })}
                                defaultValue=""
                            >
                                <option value="" disabled>Select a badge...</option>
                                {badges.map(b => (
                                    <option key={b._id} value={b._id}>{b.icon} {b.name}</option>
                                ))}
                            </select>
                            <button
                                onClick={handleAwardBadge}
                                disabled={!awardingBadgeParams || awardingBadgeParams.userId !== moderatingUser._id}
                                className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white px-4 rounded font-bold transition-colors disabled:opacity-50 text-sm"
                            >
                                Award
                            </button>
                        </div>
                    </div>

                    {/* Profile Control */}
                    <div className="pt-4 border-t border-gray-800">
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Profile Actions</label>
                        <button
                            onClick={() => handleProfileWipe(moderatingUser._id)}
                            className="w-full text-left px-4 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded text-red-400 text-sm transition-colors flex items-center justify-between"
                        >
                            <span>Wipe Profile Details</span>
                            <span className="text-xs text-red-500/70 opacity-75">Removes bio, avatar, display name</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
