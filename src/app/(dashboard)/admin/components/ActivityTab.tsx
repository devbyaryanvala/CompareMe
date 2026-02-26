export default function ActivityTab({ activity }: { activity: any[] }) {
    return (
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
    );
}
