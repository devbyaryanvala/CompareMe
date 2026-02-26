import { useState } from 'react';

export default function ReportsTab({ reports, onUpdateStatus }: { reports: any[], onUpdateStatus: (id: string, status: string) => void }) {
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const handleStatusUpdate = async (id: string, status: string) => {
        setUpdatingId(id);
        await onUpdateStatus(id, status);
        setUpdatingId(null);
    };

    return (
        <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-xl overflow-hidden p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                    User Reports Moderation
                </h2>
                <span className="px-3 py-1 bg-red-500/10 text-xs font-bold rounded-full text-red-400 border border-red-500/20">{reports.filter(r => r.status === 'Pending').length} Pending</span>
            </div>

            {reports.length === 0 ? (
                <div className="text-center py-10 text-gray-500 italic">No reports have been submitted yet.</div>
            ) : (
                <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                    {reports.map((report) => (
                        <div key={report._id} className={`p-5 rounded-xl border ${report.status === 'Pending' ? 'bg-red-950/20 border-red-900/50' : 'bg-gray-800/50 border-gray-700'}`}>
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${report.status === 'Pending' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                                                report.status === 'Dismissed' ? 'bg-gray-600/30 text-gray-400 border border-gray-600/50' :
                                                    'bg-green-500/20 text-green-500 border border-green-500/30'
                                            }`}>
                                            {report.status}
                                        </span>
                                        <span className="text-xs text-gray-500 font-medium">
                                            {new Date(report.createdAt).toLocaleString()}
                                        </span>
                                    </div>

                                    <h3 className="text-white font-bold text-lg">{report.reason}</h3>

                                    <div className="text-sm text-gray-300 bg-black/30 p-3 rounded-lg border border-white/5 inline-block">
                                        <span className="text-gray-500">Reported User:</span> <span className="font-bold text-amber-400 mx-1">{report.reportedUser?.username || 'Unknown'}</span>
                                        <span className="text-gray-600 mx-2">|</span>
                                        <span className="text-gray-500">Reporter:</span> <span className="font-bold text-blue-400 ml-1">{report.reporter?.username || 'Unknown'}</span>
                                    </div>

                                    {report.context && (
                                        <div className="mt-3 text-sm text-gray-400 italic border-l-2 border-gray-700 pl-3">
                                            "{report.context}"
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    {report.status === 'Pending' && (
                                        <>
                                            <button
                                                onClick={() => handleStatusUpdate(report._id, 'Resolved')}
                                                disabled={updatingId === report._id}
                                                className="px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/30 rounded font-bold text-xs transition-colors"
                                            >
                                                Mark Resolved
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(report._id, 'Dismissed')}
                                                disabled={updatingId === report._id}
                                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-bold text-xs transition-colors"
                                            >
                                                Dismiss Report
                                            </button>
                                        </>
                                    )}
                                    {report.status !== 'Pending' && (
                                        <button
                                            onClick={() => handleStatusUpdate(report._id, 'Pending')}
                                            disabled={updatingId === report._id}
                                            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded font-bold text-xs transition-colors"
                                        >
                                            Re-open
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
