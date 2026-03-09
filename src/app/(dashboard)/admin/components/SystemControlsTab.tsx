import { HiExclamation } from 'react-icons/hi';

export default function SystemControlsTab({
    settings,
    savingSettings,
    currentSeason,
    handleSettingsUpdate,
    handleExportData,
    handleWipeData,
    handleForceEndSeason,
    handleUpdateSeasonEnd
}: {
    settings: any;
    savingSettings: boolean;
    currentSeason: any;
    handleSettingsUpdate: (updates: any) => void;
    handleExportData: () => void;
    handleWipeData: () => void;
    handleForceEndSeason: () => void;
    handleUpdateSeasonEnd: (newEndDate: string) => Promise<void>;
}) {
    return (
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
                            <HiExclamation className="inline text-amber-500 mr-2 mb-0.5" size={18} /> Maintenance mode is currently active. Only administrators can access the platform.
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

                {/* Season Management */}
                <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="font-bold text-white text-lg">Season Management</h3>
                            <p className="text-gray-400 text-sm">Control the current running leaderboard season.</p>
                        </div>
                    </div>

                    {currentSeason ? (
                        <div className="space-y-4">
                            <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-700/50">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-bold text-[var(--accent)]">Current Season: {currentSeason.name} (S{currentSeason.number})</span>
                                    <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-bold">ACTIVE</span>
                                </div>
                                <div className="text-sm text-gray-400 flex flex-col gap-1">
                                    <span><strong className="text-gray-300">Started:</strong> {new Date(currentSeason.startDate).toLocaleString()}</span>
                                    <span><strong className="text-gray-300">Ends:</strong> {new Date(currentSeason.endDate).toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 pt-2">
                                <div className="flex gap-2">
                                    <input
                                        type="datetime-local"
                                        id="new-season-end"
                                        className="bg-[var(--surface-2)] border border-[var(--surface-3)] rounded p-2 text-white text-sm flex-1 outline-none focus:border-[var(--accent)] transition-colors"
                                    />
                                    <button
                                        onClick={() => {
                                            const val = (document.getElementById('new-season-end') as HTMLInputElement).value;
                                            if (val) handleUpdateSeasonEnd(val);
                                        }}
                                        className="bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold py-2 px-4 rounded transition-colors text-sm"
                                    >
                                        Update End Date
                                    </button>
                                </div>
                                <button
                                    onClick={handleForceEndSeason}
                                    className="w-full bg-red-600/20 text-red-500 border border-red-500/30 hover:bg-red-600 hover:text-white font-bold py-2 px-4 rounded transition-colors text-sm flex items-center justify-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                                    Force End Season Now
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p className="text-amber-500 text-sm italic">Loading season data or no active season found.</p>
                    )}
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
    );
}
