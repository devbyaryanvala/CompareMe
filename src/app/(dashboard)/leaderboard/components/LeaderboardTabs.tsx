import { Dispatch, SetStateAction } from 'react';

type LeaderboardTabsProps = {
    activeTab: 'current' | 'history';
    setActiveTab: Dispatch<SetStateAction<'current' | 'history'>>;
};

export default function LeaderboardTabs({ activeTab, setActiveTab }: LeaderboardTabsProps) {
    return (
        <div className="flex justify-center mb-10">
            <div className="flex bg-[var(--surface-1)] border border-[var(--border)] rounded-full p-1">
                <button
                    onClick={() => setActiveTab('current')}
                    className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 ${activeTab === 'current' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)] hover:text-white'}`}
                >
                    Live Rankings
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-200 ${activeTab === 'history' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)] hover:text-white'}`}
                >
                    Hall of Fame
                </button>
            </div>
        </div>
    );
}
