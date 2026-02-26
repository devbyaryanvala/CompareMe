import React from 'react';

// ─── Constants ───
export const OCCUPATIONS = [
    'Student', 'Designer', 'Developer', 'Engineer', 'Artist',
    'Entrepreneur', 'Doctor', 'Teacher', 'Gamer', 'Content Creator',
    'Athlete', 'Musician', 'Other',
];

export const VIBE_OPTIONS = [
    'Night Owl', 'Party Animal', 'Homebody', 'Gym Rat', 'Foodie',
    'Adventurer', 'Overthinker', 'Chill', 'Competitive', 'Creative',
    'Romantic', 'Mysterious',
];

export const MUSIC_OPTIONS = [
    'Hip Hop', 'Pop', 'R&B', 'Rock', 'Indie', 'EDM',
    'Jazz', 'Classical', 'Afrobeats', 'Latin', 'Metal', 'Lo-fi',
];

export const HOBBY_OPTIONS = [
    'Gaming', 'Coding', 'Hiking', 'Reading', 'Sports', 'Photography',
    'Cooking', 'Travel', 'Art', 'Music Production', 'Fitness', 'Fashion'
];

export const FEET_OPTIONS = [4, 5, 6, 7, 8];
export const INCHES_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

// ─── Pill Selector (single select) ───
export function PillSelector({ options, value, onChange, color = 'violet' }: {
    options: string[];
    value: string;
    onChange: (v: string) => void;
    color?: 'violet' | 'pink' | 'cyan' | 'green';
}) {
    const colorMap = {
        violet: { bg: 'bg-violet-500/15', border: 'border-violet-500/40', text: 'text-violet-300', glow: '0 0 12px rgba(139,92,246,0.4)' },
        pink: { bg: 'bg-pink-500/15', border: 'border-pink-500/40', text: 'text-pink-300', glow: '0 0 12px rgba(236,72,153,0.4)' },
        cyan: { bg: 'bg-cyan-500/15', border: 'border-cyan-500/40', text: 'text-cyan-300', glow: '0 0 12px rgba(6,182,212,0.4)' },
        green: { bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-300', glow: '0 0 12px rgba(16,185,129,0.4)' },
    };
    const c = colorMap[color];

    return (
        <div className="flex flex-wrap gap-2">
            {options.map(opt => {
                const isActive = value === opt;
                return (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => onChange(opt)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 ${isActive
                            ? `${c.bg} ${c.border} ${c.text}`
                            : 'bg-[var(--surface-1)] border-[var(--glass-border)] text-slate-500 hover:text-slate-300 hover:border-slate-500/30'
                            }`}
                        style={isActive ? { boxShadow: c.glow } : {}}
                    >
                        {opt}
                    </button>
                );
            })}
        </div>
    );
}

// ─── Multi Pill Selector ───
export function MultiPillSelector({ options, values, onChange, color = 'violet' }: {
    options: string[];
    values: string[];
    onChange: (v: string[]) => void;
    color?: 'violet' | 'pink' | 'cyan' | 'green';
}) {
    const colorMap = {
        violet: { bg: 'bg-violet-500/15', border: 'border-violet-500/40', text: 'text-violet-300', glow: '0 0 12px rgba(139,92,246,0.4)' },
        pink: { bg: 'bg-pink-500/15', border: 'border-pink-500/40', text: 'text-pink-300', glow: '0 0 12px rgba(236,72,153,0.4)' },
        cyan: { bg: 'bg-cyan-500/15', border: 'border-cyan-500/40', text: 'text-cyan-300', glow: '0 0 12px rgba(6,182,212,0.4)' },
        green: { bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-300', glow: '0 0 12px rgba(16,185,129,0.4)' },
    };
    const c = colorMap[color];

    const toggle = (opt: string) => {
        if (values.includes(opt)) {
            onChange(values.filter(v => v !== opt));
        } else {
            onChange([...values, opt]);
        }
    };

    return (
        <div className="flex flex-wrap gap-2">
            {options.map(opt => {
                const isActive = values.includes(opt);
                return (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => toggle(opt)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 ${isActive
                            ? `${c.bg} ${c.border} ${c.text}`
                            : 'bg-[var(--surface-1)] border-[var(--glass-border)] text-slate-500 hover:text-slate-300 hover:border-slate-500/30'
                            }`}
                        style={isActive ? { boxShadow: c.glow } : {}}
                    >
                        {opt}
                    </button>
                );
            })}
        </div>
    );
}

// ─── Height Picker (Dropdowns) ───
export function HeightPicker({ feet, inches, onChangeFeet, onChangeInches }: {
    feet: number;
    inches: number;
    onChangeFeet: (v: number) => void;
    onChangeInches: (v: number) => void;
}) {
    return (
        <div className="flex gap-3 items-end">
            <div className="flex-1">
                <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Feet</span>
                <select
                    value={feet}
                    onChange={(e) => onChangeFeet(Number(e.target.value))}
                    className="input-neon text-center font-bold"
                >
                    {FEET_OPTIONS.map(f => (
                        <option key={f} value={f}>{f}'</option>
                    ))}
                </select>
            </div>
            <div className="flex-1">
                <span className="block text-[10px] text-slate-500 font-semibold uppercase tracking-wider mb-1">Inches</span>
                <select
                    value={inches}
                    onChange={(e) => onChangeInches(Number(e.target.value))}
                    className="input-neon text-center font-bold"
                >
                    {INCHES_OPTIONS.map(i => (
                        <option key={i} value={i}>{i}"</option>
                    ))}
                </select>
            </div>
            <div className="glass rounded-xl px-4 py-2.5 text-center min-w-[70px]" style={{ boxShadow: '0 0 12px rgba(139,92,246,0.2)' }}>
                <p className="text-lg font-black text-white">{feet}'{inches}"</p>
                <p className="text-[8px] text-violet-400 font-medium uppercase">Selected</p>
            </div>
        </div>
    );
}
