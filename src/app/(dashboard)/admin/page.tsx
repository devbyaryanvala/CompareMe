'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboardPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalUsers: 0, totalComparisons: 0, avgComparisonsPerUser: '0' });
    const [users, setUsers] = useState<any[]>([]);
    const [activity, setActivity] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'users' | 'activity' | 'system'>('users');
    const [settings, setSettings] = useState<any>(null);
    const [savingSettings, setSavingSettings] = useState(false);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [moderatingUser, setModeratingUser] = useState<any | null>(null);
    const [viewingActivityUser, setViewingActivityUser] = useState<any | null>(null);
    const [userActivity, setUserActivity] = useState<any[]>([]);
    const [loadingActivity, setLoadingActivity] = useState(false);
    const [confirmAction, setConfirmAction] = useState<{ message: string; subtext?: string; onConfirm: () => Promise<void> } | null>(null);

    useEffect(() => {
        fetchAdminData();
    }, []);

    const fetchAdminData = async () => {
        setLoading(true);
        setError('');
        try {
            const [statsRes, usersRes, activityRes, settingsRes] = await Promise.all([
                fetch('/api/admin/stats'),
                fetch('/api/admin/users'),
                fetch('/api/admin/activity'),
                fetch('/api/settings')
            ]);

            if (statsRes.status === 403 || usersRes.status === 403) {
                router.push('/browse');
                return;
            }

            if (statsRes.ok && usersRes.ok && activityRes.ok && settingsRes.ok) {
                const statsData = await statsRes.json();
                const usersData = await usersRes.json();
                const activityData = await activityRes.json();
                const settingsData = await settingsRes.json();

                setStats(statsData.stats);
                setUsers(usersData.users);
                setActivity(activityData.activity);
                setSettings(settingsData.settings);
            } else {
                setError('Failed to fetch admin data');
            }
        } catch (err) {
            setError('An error occurred loading the dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = (id: string, username: string) => {
        setConfirmAction({
            message: `Delete ${username}?`,
            subtext: "This will cascade delete all comparisons they've made or been in. This action is irreversible.",
            onConfirm: async () => {
                setDeletingId(id);
                try {
                    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                        await fetchAdminData();
                    } else {
                        const data = await res.json();
                        alert(`Error: ${data.error}`);
                    }
                } catch (err) {
                    alert('Error deleting user');
                } finally {
                    setDeletingId(null);
                }
            }
        });
    };

    const handleStatusChange = (id: string, status: string) => {
        setConfirmAction({
            message: `Change user status to ${status}?`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/admin/users/${id}/status`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status })
                    });
                    if (res.ok) {
                        setModeratingUser((prev: any) => prev ? { ...prev, status } : prev);
                        await fetchAdminData();
                    } else {
                        const data = await res.json(); alert(`Error: ${data.error}`);
                    }
                } catch (err) { alert('Error updating status'); }
            }
        });
    };

    const handleStatsUpdate = (id: string, xp: number, level: number) => {
        setConfirmAction({
            message: `Force update XP to ${xp} and Level to ${level}?`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/admin/users/${id}/stats`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ xp, level })
                    });
                    if (res.ok) {
                        setModeratingUser((prev: any) => prev ? { ...prev, xp, level } : prev);
                        await fetchAdminData();
                    } else {
                        const data = await res.json(); alert(`Error: ${data.error}`);
                    }
                } catch (err) { alert('Error updating stats'); }
            }
        });
    };

    const handleProfileWipe = (id: string) => {
        setConfirmAction({
            message: "Permanently wipe this user's profile info?",
            subtext: "Are you incredibly sure? This cannot be undone.",
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/admin/users/${id}/profile`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'wipe' })
                    });
                    if (res.ok) {
                        await fetchAdminData();
                    } else {
                        const data = await res.json(); alert(`Error: ${data.error}`);
                    }
                } catch (err) { alert('Error wiping profile'); }
            }
        });
    };

    const handleRoleChange = (id: string, currentRole: string, username: string) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        const actionText = newRole === 'admin' ? 'promote' : 'demote';

        setConfirmAction({
            message: `Are you SURE you want to ${actionText} ${username} to ${newRole}?`,
            onConfirm: async () => {
                try {
                    const res = await fetch(`/api/admin/users/${id}/role`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ role: newRole })
                    });

                    if (res.ok) {
                        await fetchAdminData();
                    } else {
                        const data = await res.json();
                        alert(`Error: ${data.error}`);
                    }
                } catch (err) {
                    alert('Error updating user role');
                }
            }
        });
    };

    const handleViewActivity = async (user: any) => {
        setViewingActivityUser(user);
        setLoadingActivity(true);
        try {
            const res = await fetch(`/api/admin/users/${user._id}/activity`);
            if (res.ok) {
                const data = await res.json();
                setUserActivity(data.activity);
            } else {
                alert('Failed to load user activity');
            }
        } catch (err) {
            alert('Error loading activity');
        } finally {
            setLoadingActivity(false);
        }
    };

    const handleSettingsUpdate = async (updatedSettings: any) => {
        setSavingSettings(true);
        try {
            const res = await fetch('/api/admin/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedSettings)
            });
            if (res.ok) {
                const data = await res.json();
                setSettings(data.settings);
            } else {
                const data = await res.json();
                alert(`Error: ${data.error}`);
            }
        } catch (err) {
            alert('Error updating settings');
        } finally {
            setSavingSettings(false);
        }
    };

    const handleExportData = async () => {
        try {
            const res = await fetch('/api/admin/export');
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `rateme_export_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
            } else {
                alert('Failed to export data');
            }
        } catch (err) {
            alert('Error exporting data');
        }
    };

    const handleWipeData = async () => {
        setConfirmAction({
            message: "Wipe all Comparisons and Reset XP?",
            subtext: "Are you ABSOLUTELY sure? This will delete ALL voting history across the platform and reset all player levels back to 1. This action is catastrophic and irreversible. You should export JSON before doing this.",
            onConfirm: async () => {
                try {
                    const res = await fetch('/api/admin/wipe-data', { method: 'DELETE' });
                    if (res.ok) {
                        const data = await res.json();
                        alert(data.message || 'Data wiped successfully. Platform reset.');
                        await fetchAdminData();
                    } else {
                        const data = await res.json();
                        alert(`Error: ${data.error}`);
                    }
                } catch (err) {
                    alert('Error wiping system data');
                }
            }
        });
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    if (error) return <div className="text-center mt-20 text-red-400 text-xl font-bold">{error}</div>;

    return (
        <div className="space-y-8 pb-10">
            <div className="bg-gradient-to-r from-amber-600/20 to-orange-900/20 rounded-2xl p-8 border border-amber-500/30 shadow-lg">
                <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 mb-6 drop-shadow-md flex items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></svg>
                    Admin Control Center
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gray-900/80 rounded-xl p-6 border border-gray-700 shadow-inner flex flex-col items-center justify-center text-center">
                        <span className="text-gray-400 text-sm font-bold tracking-widest uppercase mb-2">Total Users</span>
                        <span className="text-5xl font-black text-white">{stats.totalUsers}</span>
                    </div>
                    <div className="bg-gray-900/80 rounded-xl p-6 border border-gray-700 shadow-inner flex flex-col items-center justify-center text-center">
                        <span className="text-gray-400 text-sm font-bold tracking-widest uppercase mb-2">Total Comparisons</span>
                        <span className="text-5xl font-black text-white">{stats.totalComparisons}</span>
                    </div>
                    <div className="bg-gray-900/80 rounded-xl p-6 border border-gray-700 shadow-inner flex flex-col items-center justify-center text-center">
                        <span className="text-gray-400 text-sm font-bold tracking-widest uppercase mb-2">Avg / User</span>
                        <span className="text-5xl font-black text-amber-400">{stats.avgComparisonsPerUser}</span>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-4 border-b border-gray-800">
                <button
                    onClick={() => setActiveTab('users')}
                    className={`pb-3 px-2 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'users' ? 'border-amber-500 text-amber-500' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    User Management
                </button>
                <button
                    onClick={() => setActiveTab('activity')}
                    className={`pb-3 px-2 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'activity' ? 'border-amber-500 text-amber-500' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    Recent Activity
                </button>
                <button
                    onClick={() => setActiveTab('system')}
                    className={`pb-3 px-2 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'system' ? 'border-amber-500 text-amber-500' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    System Controls
                </button>
            </div>

            {activeTab === 'activity' ? (
                <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden p-6">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                        Global Firehose
                    </h2>
                    <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {activity.map((item) => (
                            <div key={item._id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                                    </div>
                                    <div>
                                        <p className="text-gray-300 text-sm">
                                            <span className="font-bold text-white">{item.rater_id?.username || 'Unknown'}</span> compared{' '}
                                            <span className="font-bold text-amber-400">{item.user1_id?.username || 'Unknown'}</span> vs{' '}
                                            <span className="font-bold text-amber-400">{item.user2_id?.username || 'Unknown'}</span>
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Winner: <span className="font-bold text-green-400">{item.winner_id?.username || 'Unknown'}</span>
                                            <span className="mx-2">•</span>
                                            {new Date(item.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {activity.length === 0 && (
                            <div className="text-center py-10 text-gray-500 italic">No activity recorded yet.</div>
                        )}
                    </div>
                </div>
            ) : activeTab === 'system' && settings ? (
                <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden p-6">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        Global System Settings
                    </h2>

                    <div className="space-y-8 max-w-2xl">
                        {/* Maintenance Mode */}
                        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h3 className="font-bold text-white text-lg">Maintenance Mode</h3>
                                    <p className="text-gray-400 text-sm">Lock out all non-admin users and display a maintenance screen.</p>
                                </div>
                                <button
                                    onClick={() => handleSettingsUpdate({ maintenanceMode: !settings.maintenanceMode })}
                                    disabled={savingSettings}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.maintenanceMode ? 'bg-amber-500' : 'bg-gray-600'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                            {settings.maintenanceMode && (
                                <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded text-amber-500 text-sm">
                                    ⚠️ Maintenance mode is currently active. Only administrators can access the platform.
                                </div>
                            )}
                        </div>

                        {/* Broadcast Message */}
                        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="font-bold text-white text-lg">Global Broadcast</h3>
                                    <p className="text-gray-400 text-sm">Display an announcement banner to all users across the platform.</p>
                                </div>
                                <button
                                    onClick={() => handleSettingsUpdate({ broadcastActive: !settings.broadcastActive })}
                                    disabled={savingSettings}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.broadcastActive ? 'bg-indigo-500' : 'bg-gray-600'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.broadcastActive ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="space-y-3">
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider">Announcement Text</label>
                                <textarea
                                    id="broadcast-msg"
                                    defaultValue={settings.broadcastMessage}
                                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all placeholder-gray-600 min-h-[100px]"
                                    placeholder="Enter the broadcast message..."
                                />
                                <button
                                    onClick={() => handleSettingsUpdate({ broadcastMessage: (document.getElementById('broadcast-msg') as HTMLTextAreaElement).value })}
                                    disabled={savingSettings}
                                    className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded transition-colors disabled:opacity-50"
                                >
                                    {savingSettings ? 'Saving...' : 'Update Message'}
                                </button>
                            </div>
                        </div>

                        {/* Data Export */}
                        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-white text-lg">Data Export</h3>
                                    <p className="text-gray-400 text-sm">Download a complete JSON backup of all users and comparisons.</p>
                                </div>
                                <button
                                    onClick={handleExportData}
                                    className="bg-emerald-600 hover:bg-emerald-500 flex items-center gap-2 text-white font-bold py-2 px-4 rounded transition-colors"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                    Export JSON
                                </button>
                            </div>
                        </div>

                        {/* Dangerous Wipe Action */}
                        <div className="bg-red-950/20 p-6 rounded-xl border border-red-900/50">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-red-500 text-lg flex items-center gap-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                                        Danger Zone
                                    </h3>
                                    <p className="text-gray-400 text-sm">Permanently delete all comparison history and reset all player XP. <br />You should <span className="text-emerald-500 font-bold">Export JSON</span> before doing this.</p>
                                </div>
                                <button
                                    onClick={handleWipeData}
                                    className="bg-red-600/20 text-red-500 border border-red-500/30 hover:bg-red-600 hover:text-white flex items-center gap-2 font-bold py-2 px-4 rounded transition-colors"
                                >
                                    Wipe Platform Data
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            ) : (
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
            )}

            {/* Moderation Modal */}
            {moderatingUser && (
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
            )}

            {/* Granular Activity Modal */}
            {
                viewingActivityUser && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-2xl shadow-2xl relative max-h-[90vh] flex flex-col">
                            <button
                                onClick={() => { setViewingActivityUser(null); setUserActivity([]); }}
                                className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>

                            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                                Activity Log: {viewingActivityUser.username}
                            </h3>
                            <p className="text-gray-400 text-sm mb-6 border-b border-gray-800 pb-4">
                                Recent comparisons this user has rated or been featured in.
                            </p>

                            <div className="overflow-y-auto flex-1 custom-scrollbar pr-2 space-y-3">
                                {loadingActivity ? (
                                    <div className="flex justify-center py-10">
                                        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                ) : userActivity.length > 0 ? (
                                    userActivity.map((item) => {
                                        const isRater = item.rater_id?._id === viewingActivityUser._id;
                                        const isSubject = (item.user1_id?._id === viewingActivityUser._id) || (item.user2_id?._id === viewingActivityUser._id);

                                        return (
                                            <div key={item._id} className="bg-gray-800 rounded-lg p-3 mx-1 my-1 border border-gray-700 text-sm flex gap-3">
                                                <div className="mt-1">
                                                    {isRater ? (
                                                        <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Rated</span>
                                                    ) : isSubject ? (
                                                        <span className="bg-purple-500/20 text-purple-400 border border-purple-500/30 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">Subject</span>
                                                    ) : null}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-gray-300">
                                                        <span className="font-bold text-white">{item.rater_id?.username || 'Unknown'}</span> compared{' '}
                                                        <span className="font-bold text-amber-400">{item.user1_id?.username || 'Unknown'}</span> vs{' '}
                                                        <span className="font-bold text-amber-400">{item.user2_id?.username || 'Unknown'}</span>
                                                    </p>
                                                    <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
                                                        <span>Winner: <span className="font-bold text-green-400">{item.winner_id?.username || 'Unknown'}</span></span>
                                                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })
                                ) : (
                                    <div className="text-center py-10 text-gray-500 italic">No activity recorded for this user yet.</div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

            {/* Global Custom Confirm Modal */}
            {confirmAction && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative mt-[-10vh]">
                        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                            <span className="text-amber-500">⚠</span> Confirm Action
                        </h3>
                        <p className="text-gray-300 mb-2">{confirmAction.message}</p>
                        {confirmAction.subtext && <p className="text-gray-500 text-sm mb-6">{confirmAction.subtext}</p>}

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => setConfirmAction(null)}
                                className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    await confirmAction.onConfirm();
                                    setConfirmAction(null);
                                }}
                                className="flex-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg transition-colors shadow-lg shadow-amber-500/20"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
