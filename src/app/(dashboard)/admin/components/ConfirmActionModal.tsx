export default function ConfirmActionModal({
    confirmAction,
    setConfirmAction
}: {
    confirmAction: { message: string, subtext?: string, onConfirm: () => Promise<void> } | null;
    setConfirmAction: (action: any) => void;
}) {
    if (!confirmAction) return null;

    return (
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
                        className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg transition-colors"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}
