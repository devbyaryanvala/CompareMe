import { useState } from 'react';

export default function FlameMeter({ value, onChange, side }: { value: number; onChange: (v: number) => void; side: 'left' | 'right' }) {
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);
    const [burstIndex, setBurstIndex] = useState<number | null>(null);

    const activeColor = side === 'left' ? 'var(--accent-left)' : 'var(--accent-right)';
    const dimColor = '#333333';

    const handleClick = (index: number) => {
        onChange(index);
        setBurstIndex(index);
        setTimeout(() => setBurstIndex(null), 500);
    };

    const displayValue = hoverIndex !== null ? hoverIndex : value;

    return (
        <div className="flex items-center justify-center">
            {[1, 2, 3, 4, 5].map((i) => {
                const isActive = i <= displayValue;
                const isSelected = i <= value && hoverIndex === null;
                const isBurst = burstIndex !== null && i <= burstIndex;

                return (
                    <button
                        key={i}
                        type="button"
                        onClick={() => handleClick(i)}
                        onMouseEnter={() => setHoverIndex(i)}
                        onMouseLeave={() => setHoverIndex(null)}
                        className="relative p-[3px] md:p-1 cursor-pointer transition-transform duration-150 hover:scale-125 active:scale-110 focus:outline-none"
                    >
                        {isBurst && (
                            <span
                                className="flame-burst"
                                style={{ '--burst-color': activeColor } as React.CSSProperties}
                            />
                        )}
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            className={`w-[12px] h-[12px] md:w-5 md:h-5 transition-all duration-200 ${isSelected ? 'flame-pulse' : ''}`}
                            fill={isActive ? activeColor : dimColor}
                            stroke={isActive ? activeColor : 'rgba(148,163,184,0.15)'}
                            strokeWidth="1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
                        </svg>
                    </button>
                );
            })}
        </div>
    );
}
