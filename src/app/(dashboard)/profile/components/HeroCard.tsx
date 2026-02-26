import Link from 'next/link';

type HeroCardProps = {
    user: any;
    isPublicView?: boolean;
};

export default function HeroCard({ user, isPublicView = false }: HeroCardProps) {
    return (
        <div className="card rounded-2xl p-8 relative overflow-hidden flex flex-col items-center">
            {/* Profile Image */}
            <div
                className="w-28 h-28 rounded-full overflow-hidden mb-5 ring-2 ring-[var(--border)]"
                style={{ background: 'var(--surface-2)' }}
            >
                {user.profile_image_url ? (
                    <img src={user.profile_image_url} alt={user.username} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl font-black text-[var(--text-muted)]">
                        {(user.display_name || user.username)?.charAt(0).toUpperCase()}
                    </div>
                )}
            </div>

            {/* Name & Username */}
            <h1 className="text-2xl font-black text-white mb-1">
                {user.display_name || user.username}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mb-4">@{user.username}</p>

            {/* Bio */}
            {user.bio && (
                <p className="text-sm text-[var(--text-secondary)] text-center max-w-md mb-5 leading-relaxed">
                    {user.bio}
                </p>
            )}

            {/* Badges */}
            {user.badges && user.badges.length > 0 && (
                <div className="flex flex-wrap justify-center gap-2 mb-5">
                    {user.badges.map((b: any) => (
                        <div key={b.badge._id} title={b.badge.description} className="flex items-center gap-2 px-3 py-1.5 bg-[var(--surface-2)] rounded-full border border-[var(--border)] cursor-help hover:border-[var(--surface-3)] transition-colors">
                            <span className="text-base">{b.badge.icon}</span>
                            <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">{b.badge.name}</span>
                        </div>
                    ))}
                </div>
            )}

            {!isPublicView && (
                <Link
                    href="/profile/edit"
                    className="px-6 py-2.5 card rounded-xl text-sm font-semibold text-[var(--accent)] hover:text-white hover:bg-[var(--accent-muted)] transition-all border border-[var(--border-accent)]"
                >
                    Edit Profile
                </Link>
            )}
        </div>
    );
}
