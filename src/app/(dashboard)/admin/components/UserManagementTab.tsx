export default function UserManagementTab({
    users,
    handleViewActivity,
    handleRoleChange,
    setModeratingUser,
    handleDeleteUser,
    deletingId
}: {
    users: any[];
    handleViewActivity: (user: any) => void;
    handleRoleChange: (id: string, currentRole: string, username: string) => void;
    setModeratingUser: (user: any) => void;
    handleDeleteUser: (id: string, username: string) => void;
    deletingId: string | null;
}) {
    return (
        <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    User Management
                </h2>
                <span className="px-3 py-1 bg-gray-800 text-xs font-bold rounded-full text-gray-400">{users.length} Records</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-900/50 border-b border-gray-800 font-bold tracking-wider">
                        <tr>
                            <th scope="col" className="px-6 py-4">Username</th>
                            <th scope="col" className="px-6 py-4">Email</th>
                            <th scope="col" className="px-6 py-4 text-center">Level / XP</th>
                            <th scope="col" className="px-6 py-4 text-center">Role</th>
                            <th scope="col" className="px-6 py-4">Created At</th>
                            <th scope="col" className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => {
                            const isSuperadmin = user.email === 'admin@user.com';
                            return (
                                <tr key={user._id} className="border-b border-gray-800/50 hover:bg-gray-800/20 transition-colors">
                                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden flex items-center justify-center border border-gray-700">
                                                {user.profile_image_url ? (
                                                    <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-gray-500 font-bold">{user.username.charAt(0).toUpperCase()}</span>
                                                )}
                                            </div>
                                            <div className="flex flex-col">
                                                <span>{user.username} {isSuperadmin && <span className="text-amber-500 text-xs ml-1" title="Superadmin">👑</span>}</span>
                                                {user.display_name && <span className="text-xs text-gray-500">{user.display_name}</span>}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">{user.email}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="bg-purple-900/30 text-purple-400 border border-purple-800/50 px-2 py-0.5 rounded text-xs">Lvl {user.level}</span>
                                            <span className="text-gray-500 text-xs">{user.xp} XP</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {user.role === 'admin' ? (
                                            <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-1 rounded shadow-sm text-xs font-bold uppercase tracking-wide">Admin</span>
                                        ) : (
                                            <span className="text-gray-500 text-xs">User</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-xs">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {!isSuperadmin ? (
                                            <div className="flex items-center justify-end gap-2">
                                                <a
                                                    href={`/profile/${user._id}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-[var(--accent)] hover:text-white bg-[var(--accent-muted)] hover:bg-[var(--accent)] font-medium px-3 py-1.5 rounded transition-colors border border-[var(--border-accent)] hover:border-[var(--accent)] text-xs flex items-center gap-1"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                                    Profile
                                                </a>
                                                <button
                                                    onClick={() => handleViewActivity(user)}
                                                    className="text-emerald-400 hover:text-white bg-emerald-400/10 hover:bg-emerald-500 font-medium px-3 py-1.5 rounded transition-colors border border-emerald-500/20 hover:border-emerald-500 text-xs flex items-center gap-1"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                                                    Activity
                                                </button>

                                                <button
                                                    onClick={() => handleRoleChange(user._id, user.role, user.username)}
                                                    className={`px-3 py-1.5 rounded transition-colors text-xs font-medium border ${user.role === 'admin'
                                                        ? 'text-amber-400 bg-amber-400/10 border-amber-500/20 hover:bg-amber-500 hover:text-white hover:border-amber-500'
                                                        : 'text-blue-400 bg-blue-400/10 border-blue-500/20 hover:bg-blue-500 hover:text-white hover:border-blue-500'
                                                        }`}
                                                >
                                                    {user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                                                </button>

                                                <button
                                                    onClick={() => setModeratingUser(user)}
                                                    className="text-purple-400 hover:text-white bg-purple-400/10 hover:bg-purple-500 font-medium px-3 py-1.5 rounded transition-colors border border-purple-500/20 hover:border-purple-500 text-xs"
                                                >
                                                    Moderate
                                                </button>

                                                <button
                                                    onClick={() => handleDeleteUser(user._id, user.username)}
                                                    disabled={deletingId === user._id}
                                                    className="text-red-400 hover:text-white bg-red-400/10 hover:bg-red-500 font-medium px-3 py-1.5 rounded transition-colors border border-red-500/20 hover:border-red-500 disabled:opacity-50 text-xs"
                                                >
                                                    {deletingId === user._id ? 'Deleting...' : 'Delete'}
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-amber-600/50 block px-3 py-1.5 font-bold uppercase tracking-wide">Protected</span>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
