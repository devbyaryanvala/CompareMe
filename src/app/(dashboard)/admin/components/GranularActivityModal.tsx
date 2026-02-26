export default function GranularActivityModal({
    viewingActivityUser,
    setViewingActivityUser,
    userActivity,
    setUserActivity,
    loadingActivity
}: {
    viewingActivityUser: any;
    setViewingActivityUser: (user: any) => void;
    userActivity: any[];
    setUserActivity: (activity: any[]) => void;
    loadingActivity: boolean;
}) {
    if (!viewingActivityUser) return null;

    return (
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
    );
}
