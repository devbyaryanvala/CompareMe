'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const STEPS = [
    { id: 'account', label: 'Account' },
    { id: 'profile', label: 'Profile' },
    { id: 'details', label: 'Details' },
    { id: 'photo', label: 'Photo' },
];

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        display_name: '',
        age: '',
        gender: '',
        bio: '',
        profile_image_url: '',
        location: '',
        occupation: '',
        hobbies: '',
        looking_for: '',
        height: '',
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // On step 0 or 1, go to next step
        if (step < STEPS.length - 1) {
            // Validate current step
            if (step === 0 && (!formData.username || !formData.email || !formData.password)) {
                setError('Please fill in all required fields');
                return;
            }
            setError('');
            setStep(step + 1);
            return;
        }

        // Final step — submit
        setIsLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to register');
            }

            router.push('/browse');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--surface-0)] p-4 relative overflow-hidden">
            {/* Background Orbs */}
            <div className="orb orb-magenta w-[400px] h-[400px] absolute top-[-10%] left-[-5%]" style={{ animationDelay: '0s' }} />
            <div className="orb orb-cyan w-[350px] h-[350px] absolute bottom-[-10%] right-[-5%]" style={{ animationDelay: '3s' }} />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="w-full max-w-lg relative"
            >
                <div className="glass-intense neon-border-magenta rounded-2xl p-8 relative overflow-hidden">
                    {/* Top glow line */}
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent" />

                    <div className="text-center mb-6">
                        <h1 className="text-3xl font-black gradient-text-animated mb-2">
                            Join the Game
                        </h1>
                        <p className="text-slate-400 text-sm">Create your profile to enter the arena.</p>
                    </div>

                    {/* Step Indicator */}
                    <div className="flex items-center justify-center gap-2 mb-6">
                        {STEPS.map((s, i) => (
                            <div key={s.id} className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => i < step && setStep(i)}
                                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-all ${i <= step
                                        ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-lg'
                                        : 'bg-[var(--surface-2)] text-slate-500'
                                        } ${i < step ? 'cursor-pointer hover:scale-110' : 'cursor-default'}`}
                                >
                                    {i + 1}
                                </button>
                                {i < STEPS.length - 1 && (
                                    <div className={`w-8 h-0.5 rounded-full transition-colors ${i < step ? 'bg-violet-500' : 'bg-[var(--surface-3)]'}`} />
                                )}
                            </div>
                        ))}
                    </div>
                    <p className="text-center text-xs text-slate-500 mb-5 font-semibold uppercase tracking-wider">{STEPS[step].label}</p>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mb-5 p-3 glass rounded-xl text-red-300 text-sm text-center"
                            style={{ borderColor: 'rgba(239,68,68,0.3)' }}
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <AnimatePresence mode="wait">
                            {/* Step 1: Account */}
                            {step === 0 && (
                                <motion.div
                                    key="step-0"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4"
                                >
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Username *</label>
                                        <input type="text" name="username" value={formData.username} onChange={handleChange} required className="input-neon" placeholder="e.g. shadow_player" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Email *</label>
                                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className="input-neon" placeholder="you@example.com" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Password *</label>
                                        <input type="password" name="password" value={formData.password} onChange={handleChange} required className="input-neon" placeholder="••••••••" />
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 2: Profile Details */}
                            {step === 1 && (
                                <motion.div
                                    key="step-1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Display Name</label>
                                            <input type="text" name="display_name" value={formData.display_name} onChange={handleChange} className="input-neon" placeholder="Your cool name" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Age</label>
                                            <input type="number" name="age" value={formData.age} onChange={handleChange} min="13" max="120" className="input-neon" placeholder="18" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Gender</label>
                                            <select name="gender" value={formData.gender} onChange={handleChange} className="input-neon">
                                                <option value="">Select</option>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="non-binary">Non-binary</option>
                                                <option value="other">Other</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Location</label>
                                            <input type="text" name="location" value={formData.location} onChange={handleChange} className="input-neon" placeholder="City, Country" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Bio</label>
                                        <textarea name="bio" value={formData.bio} onChange={handleChange} rows={3} className="input-neon resize-none" placeholder="Tell others about yourself..." />
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 3: Additional Details */}
                            {step === 2 && (
                                <motion.div
                                    key="step-2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4"
                                >
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Occupation</label>
                                            <input type="text" name="occupation" value={formData.occupation} onChange={handleChange} className="input-neon" placeholder="e.g. Designer, Student" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Height</label>
                                            <input type="text" name="height" value={formData.height} onChange={handleChange} className="input-neon" placeholder="e.g. 5'10&quot; or 178cm" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Looking For</label>
                                        <select name="looking_for" value={formData.looking_for} onChange={handleChange} className="input-neon">
                                            <option value="">Select</option>
                                            <option value="friends">Friends</option>
                                            <option value="dating">Dating</option>
                                            <option value="networking">Networking</option>
                                            <option value="just fun">Just checking it out</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Hobbies & Interests</label>
                                        <textarea name="hobbies" value={formData.hobbies} onChange={handleChange} rows={2} className="input-neon resize-none" placeholder="Gaming, Hiking, Coding..." />
                                    </div>
                                </motion.div>
                            )}

                            {/* Step 4: Photo */}
                            {step === 3 && (
                                <motion.div
                                    key="step-3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4"
                                >
                                    {/* Live Preview */}
                                    <div className="flex justify-center mb-2">
                                        <div
                                            className="w-24 h-24 rounded-full overflow-hidden flex items-center justify-center"
                                            style={{
                                                border: '2px solid var(--neon-magenta)',
                                                boxShadow: '0 0 20px rgba(236,72,153,0.25)',
                                                background: 'var(--surface-1)',
                                            }}
                                        >
                                            {formData.profile_image_url ? (
                                                <img src={formData.profile_image_url} alt="Preview" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-3xl text-slate-500 font-bold">
                                                    {(formData.display_name || formData.username || '?').charAt(0).toUpperCase()}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Profile Image URL</label>
                                        <input type="url" name="profile_image_url" value={formData.profile_image_url} onChange={handleChange} className="input-neon" placeholder="https://example.com/avatar.jpg" />
                                        <p className="text-[10px] text-slate-600 mt-1">Paste a direct image link (imgur, etc). This helps others rate you!</p>
                                    </div>

                                    <div className="glass rounded-xl p-4 text-center">
                                        <p className="text-xs text-slate-400">
                                            💡 <span className="font-semibold text-slate-300">Tip:</span> Users with profile photos get rated <span className="text-pink-400 font-bold">3x more</span> often!
                                        </p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Navigation Buttons */}
                        <div className="flex gap-3 mt-6">
                            {step > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setStep(step - 1)}
                                    className="px-5 py-3 glass rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                                >
                                    Back
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 btn-neon btn-neon-magenta py-3 text-sm rounded-xl font-black tracking-wide disabled:opacity-50"
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Creating...
                                    </span>
                                ) : step < STEPS.length - 1 ? 'Continue →' : 'Create Profile'}
                            </button>
                        </div>
                    </form>

                    <p className="mt-6 text-center text-slate-500 text-sm">
                        Already in the game?{' '}
                        <Link href="/login" className="text-pink-400 hover:text-pink-300 font-semibold transition-colors">
                            Log In
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
