import { motion, AnimatePresence } from 'framer-motion';

type ReportModalProps = {
    isOpen: boolean;
    onClose: () => void;
    reportReason: string;
    setReportReason: (reason: string) => void;
    reportContext: string;
    setReportContext: (context: string) => void;
    isReporting: boolean;
    onSubmit: () => Promise<void>;
};

export default function ReportModal({
    isOpen,
    onClose,
    reportReason,
    setReportReason,
    reportContext,
    setReportContext,
    isReporting,
    onSubmit
}: ReportModalProps) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="card-elevated rounded-2xl w-full max-w-sm overflow-hidden"
                    >
                        <div className="p-5">
                            <h2 className="text-xl font-bold text-white mb-4">Report User</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2 uppercase tracking-wider">Reason</label>
                                    <select
                                        value={reportReason}
                                        onChange={(e) => setReportReason(e.target.value)}
                                        className="input-clean appearance-none"
                                    >
                                        <option value="Inappropriate Profile Photo">Inappropriate Profile Photo</option>
                                        <option value="Fake Profile">Fake Profile</option>
                                        <option value="Harassment">Harassment</option>
                                        <option value="Spam">Spam</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2 uppercase tracking-wider">Additional Details (Optional)</label>
                                    <textarea
                                        value={reportContext}
                                        onChange={(e) => setReportContext(e.target.value)}
                                        className="input-clean min-h-[100px] resize-none"
                                        placeholder="Provide more context..."
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-2.5 rounded-xl border border-[var(--border)] text-white font-semibold text-sm hover:bg-white/[0.03] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={onSubmit}
                                    disabled={isReporting}
                                    className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-colors disabled:opacity-50"
                                >
                                    {isReporting ? 'Submitting...' : 'Submit Report'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
