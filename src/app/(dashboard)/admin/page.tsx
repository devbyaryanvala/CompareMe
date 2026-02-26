'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ReportsTab from './components/ReportsTab';
import UserManagementTab from './components/UserManagementTab';
import ActivityTab from './components/ActivityTab';
import SystemControlsTab from './components/SystemControlsTab';
import BadgesTab from './components/BadgesTab';
import ModerationModal from './components/ModerationModal';
import GranularActivityModal from './components/GranularActivityModal';
import ConfirmActionModal from './components/ConfirmActionModal';

export default function AdminDashboardPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalUsers: 0, totalComparisons: 0, avgComparisonsPerUser: '0' });
    const [users, setUsers] = useState<any[]>([]);
    const [activity, setActivity] = useState<any[]>([]);
    const [reports, setReports] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'users' | 'activity' | 'system' | 'badges' | 'reports'>('users');
    const [settings, setSettings] = useState<any>(null);
    const [currentSeason, setCurrentSeason] = useState<any>(null);
    const [badges, setBadges] = useState<any[]>([]);
    const [newBadgeData, setNewBadgeData] = useState({ name: '', description: '', icon: '', rarity: 'Common' });
    const [creatingBadge, setCreatingBadge] = useState(false);
    const [awardingBadgeParams, setAwardingBadgeParams] = useState<{ userId: string, badgeId: string } | null>(null);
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
            const [statsRes, usersRes, activityRes, settingsRes, badgesRes, reportsRes, seasonRes] = await Promise.all([
                fetch('/api/admin/stats'),
                fetch('/api/admin/users'),
                fetch('/api/admin/activity'),
                fetch('/api/settings'),
                fetch('/api/admin/badges'),
                fetch('/api/admin/reports'),
                fetch('/api/seasons/current')
            ]);

            if (statsRes.status === 403 || usersRes.status === 403) {
                router.push('/browse');
                return;
            }

            if (statsRes.ok && usersRes.ok && activityRes.ok && settingsRes.ok && badgesRes.ok && reportsRes.ok) {
                const statsData = await statsRes.json();
                const usersData = await usersRes.json();
                const activityData = await activityRes.json();
                const settingsData = await settingsRes.json();
                const badgesData = await badgesRes.json();
                const reportsData = await reportsRes.json();
                const seasonData = await seasonRes.json();

                setStats(statsData.stats);
                setUsers(usersData.users);
                setActivity(activityData.activity);
                setSettings(settingsData.settings);
                setBadges(badgesData.badges);
                setReports(reportsData.reports || []);
                setCurrentSeason(seasonData.season);
            } else {
                setError('Failed to fetch admin data');
            }
        } catch (err) {
            setError('An error occurred loading the dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateReportStatus = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/admin/reports/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setReports(prev => prev.map(r => r._id === id ? { ...r, status } : r));
            } else {
                alert('Failed to update report status');
            }
        } catch (error) {
            console.error(error);
            alert('Error updating report');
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

    const handleForceEndSeason = () => {
        setConfirmAction({
            message: 'Force End Season & Reset All Ranks?',
            subtext: "This will instantly end the current season, snapshot everyone's score into the Hall of Fame, reset all players to Level 1 / 0 XP, and start a new 30-day season.",
            onConfirm: async () => {
                try {
                    const newSeasonName = prompt("Enter a name for the NEW season:", `Season ${currentSeason ? currentSeason.number + 1 : 2}`);
                    if (!newSeasonName) return;

                    const res = await fetch('/api/admin/seasons', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ newSeasonName, durationDays: 30 })
                    });

                    if (res.ok) {
                        alert('Season ended successfully. Ranks have been reset.');
                        await fetchAdminData();
                    } else {
                        const data = await res.json();
                        alert(`Error: ${data.error}`);
                    }
                } catch (err) { alert('Error ending season'); }
            }
        });
    };

    const handleUpdateSeasonEnd = async (newEndDate: string) => {
        try {
            const res = await fetch('/api/admin/seasons', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newEndDate })
            });
            if (res.ok) {
                await fetchAdminData();
                alert('Season end date updated.');
            } else {
                alert('Failed to update season.');
            }
        } catch (error) {
            alert('Error updating season');
        }
    };

    const handleCreateBadge = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreatingBadge(true);
        try {
            const res = await fetch('/api/admin/badges', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newBadgeData)
            });
            if (res.ok) {
                alert('Badge created!');
                setNewBadgeData({ name: '', description: '', icon: '', rarity: 'Common' });
                await fetchAdminData();
            } else {
                const data = await res.json();
                alert(`Error: ${data.error}`);
            }
        } catch (err) {
            alert('Error creating badge');
        } finally {
            setCreatingBadge(false);
        }
    };

    const handleAwardBadge = async () => {
        if (!awardingBadgeParams || !awardingBadgeParams.badgeId) return;
        try {
            const res = await fetch('/api/admin/badges/award', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(awardingBadgeParams)
            });
            if (res.ok) {
                alert('Badge awarded to user successfully!');
                setAwardingBadgeParams(null);
            } else {
                const data = await res.json();
                alert(`Error: ${data.error}`);
            }
        } catch (err) {
            alert('Error awarding badge');
        }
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
                <button
                    onClick={() => setActiveTab('badges')}
                    className={`pb-3 px-2 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'badges' ? 'border-amber-500 text-amber-500' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
                >
                    Badges
                </button>
                <div className="flex-1" />
                <button
                    onClick={() => setActiveTab('reports')}
                    className={`pb-3 px-4 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-2 ${activeTab === 'reports' ? 'border-red-500 text-red-500 bg-red-500/10 rounded-t-lg' : 'border-transparent text-red-400 hover:text-red-300'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                    Reports {reports.filter(r => r.status === 'Pending').length > 0 && <span className="bg-red-500 text-white rounded-full px-2 py-0.5 text-[10px] ml-1">{reports.filter(r => r.status === 'Pending').length}</span>}
                </button>
            </div>

            {activeTab === 'reports' ? (
                <ReportsTab reports={reports} onUpdateStatus={handleUpdateReportStatus} />
            ) : activeTab === 'activity' ? (
                <ActivityTab activity={activity} />
            ) : activeTab === 'system' && settings ? (
                <SystemControlsTab
                    settings={settings}
                    savingSettings={savingSettings}
                    currentSeason={currentSeason}
                    handleSettingsUpdate={handleSettingsUpdate}
                    handleExportData={handleExportData}
                    handleWipeData={handleWipeData}
                    handleForceEndSeason={handleForceEndSeason}
                    handleUpdateSeasonEnd={handleUpdateSeasonEnd}
                />
            ) : activeTab === 'badges' ? (
                <BadgesTab
                    badges={badges}
                    newBadgeData={newBadgeData}
                    setNewBadgeData={setNewBadgeData}
                    creatingBadge={creatingBadge}
                    handleCreateBadge={handleCreateBadge}
                />
            ) : (
                <UserManagementTab
                    users={users}
                    handleViewActivity={handleViewActivity}
                    handleRoleChange={handleRoleChange}
                    setModeratingUser={setModeratingUser}
                    handleDeleteUser={handleDeleteUser}
                    deletingId={deletingId}
                />
            )}

            <ModerationModal
                moderatingUser={moderatingUser}
                setModeratingUser={setModeratingUser}
                handleStatusChange={handleStatusChange}
                handleStatsUpdate={handleStatsUpdate}
                handleProfileWipe={handleProfileWipe}
                badges={badges}
                awardingBadgeParams={awardingBadgeParams}
                setAwardingBadgeParams={setAwardingBadgeParams}
                handleAwardBadge={handleAwardBadge}
            />

            <GranularActivityModal
                viewingActivityUser={viewingActivityUser}
                setViewingActivityUser={setViewingActivityUser}
                userActivity={userActivity}
                setUserActivity={setUserActivity}
                loadingActivity={loadingActivity}
            />

            <ConfirmActionModal
                confirmAction={confirmAction}
                setConfirmAction={setConfirmAction}
            />
        </div>
    );
}
