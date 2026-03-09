import { HiUser } from 'react-icons/hi';

type BasicInfoProps = {
    user: any;
};

export default function BasicInfo({ user }: BasicInfoProps) {
    return (
        <div className="card rounded-2xl p-6">
            <h2 className="text-base font-bold mb-5 flex items-center gap-2 text-white">
                <HiUser size={18} className="text-purple-400" /> Basic Info
            </h2>

            <ul className="space-y-2.5">
                {[
                    { label: 'Age', value: user.age || 'Not set' },
                    { label: 'Gender', value: user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : 'Not set' },
                    { label: 'Height', value: user.height || 'Not set' },
                    { label: 'Location', value: user.location || 'Not set' },
                    { label: 'Occupation', value: user.occupation || 'Not set' },
                    { label: 'Hobbies', value: user.hobbies || 'Not set' },
                    { label: 'Joined', value: new Date(user.createdAt).toLocaleDateString() },
                ].map(item => (
                    <li key={item.label} className="flex justify-between items-center bg-[var(--surface-2)] p-3 rounded-xl border border-[var(--border)]">
                        <span className="text-[var(--text-muted)] text-xs font-semibold uppercase tracking-wider">{item.label}</span>
                        <span className="text-white text-sm font-medium text-right max-w-[60%]">{item.value}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
