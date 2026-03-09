import { HiSparkles, HiMusicNote } from 'react-icons/hi';

type VibeAndMusicProps = {
    user: any;
};

export default function VibeAndMusic({ user }: VibeAndMusicProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            {/* Vibe Check */}
            <div className="card rounded-2xl p-6">
                <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-white">
                    <HiSparkles size={18} className="text-purple-400" /> Vibe Check
                </h2>
                {user.vibe_tags && user.vibe_tags.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {user.vibe_tags.map((tag: string) => (
                            <span
                                key={tag}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent-muted)] border border-[var(--border-accent)] text-[var(--accent)]"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-[var(--text-muted)] italic">No vibes set yet.</p>
                )}
            </div>

            {/* Music Taste */}
            <div className="card rounded-2xl p-6">
                <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-white">
                    <HiMusicNote size={18} className="text-cyan-400" /> Music Taste
                </h2>
                {user.music_taste && user.music_taste.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {user.music_taste.map((tag: string) => (
                            <span
                                key={tag}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[var(--accent-secondary-muted)] border border-[var(--border)] text-[var(--accent-secondary)]"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-[var(--text-muted)] italic">No music taste set yet.</p>
                )}
            </div>
        </div>
    );
}
