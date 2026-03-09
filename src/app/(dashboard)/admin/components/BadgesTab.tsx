import { HiSparkles } from 'react-icons/hi';

export default function BadgesTab({
    badges,
    newBadgeData,
    setNewBadgeData,
    creatingBadge,
    handleCreateBadge
}: {
    badges: any[];
    newBadgeData: { name: string, description: string, icon: string, rarity: string };
    setNewBadgeData: (data: any) => void;
    creatingBadge: boolean;
    handleCreateBadge: (e: React.FormEvent) => void;
}) {
    return (
        <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden p-6">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <HiSparkles className="text-[var(--accent)]" size={24} /> Badge Creator
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <form onSubmit={handleCreateBadge} className="space-y-4 bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Badge Name</label>
                            <input required value={newBadgeData.name} onChange={e => setNewBadgeData({ ...newBadgeData, name: e.target.value })} className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white" placeholder="e.g. Beta Tester" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Description</label>
                            <input required value={newBadgeData.description} onChange={e => setNewBadgeData({ ...newBadgeData, description: e.target.value })} className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white" placeholder="e.g. Participated in the early beta" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Icon (Emoji/Text)</label>
                                <input required value={newBadgeData.icon} onChange={e => setNewBadgeData({ ...newBadgeData, icon: e.target.value })} className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white" placeholder="e.g. SVG or Text" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Rarity</label>
                                <select value={newBadgeData.rarity} onChange={e => setNewBadgeData({ ...newBadgeData, rarity: e.target.value })} className="w-full bg-gray-900 border border-gray-700 rounded-lg p-2.5 text-white">
                                    <option>Common</option>
                                    <option>Rare</option>
                                    <option>Epic</option>
                                    <option>Legendary</option>
                                    <option>Mythic</option>
                                </select>
                            </div>
                        </div>
                        <button type="submit" disabled={creatingBadge} className="w-full bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-bold py-2.5 rounded-lg mt-4 transition-colors">
                            {creatingBadge ? 'Creating...' : 'Create Badge'}
                        </button>
                    </form>
                </div>

                <div>
                    <h3 className="font-bold text-white mb-4">Existing Badges ({badges.length})</h3>
                    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {badges.map(b => (
                            <div key={b._id} className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center gap-4">
                                <div className="text-3xl">{b.icon}</div>
                                <div>
                                    <h4 className="font-bold text-white flex items-center gap-2">
                                        {b.name}
                                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/10 uppercase tracking-widest">{b.rarity}</span>
                                    </h4>
                                    <p className="text-xs text-gray-400 mt-1">{b.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
