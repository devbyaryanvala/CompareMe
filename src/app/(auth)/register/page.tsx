'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const STEPS = [
    { id: 'account', label: 'Account' },
    { id: 'profile', label: 'Profile' },
    { id: 'details', label: 'Details' },
    { id: 'photo', label: 'Photo' },
];

import {
    OCCUPATIONS,
    VIBE_OPTIONS,
    MUSIC_OPTIONS,
    PillSelector,
    MultiPillSelector,
    HeightPicker
} from '@/components/ui/Selectors';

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
        vibe_tags: [] as string[],
        music_taste: [] as string[],
    });
    const [customOccupation, setCustomOccupation] = useState('');
    const [heightFeet, setHeightFeet] = useState(5);
    const [heightInches, setHeightInches] = useState(7);
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Sync height state
    useEffect(() => {
        setFormData(p => ({ ...p, height: `${heightFeet}'${heightInches}"` }));
    }, [heightFeet, heightInches]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (step < STEPS.length - 1) {
            if (step === 0 && (!formData.username || !formData.email || !formData.password)) {
                setError('Please fill in all required fields');
                return;
            }
            setError('');
            setStep(step + 1);
            return;
        }

        if (step === STEPS.length - 1 && !formData.profile_image_url) {
            setError('Please upload a profile photo to continue');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            // Send OTP first
            const res = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to send verification code');
            }

            // Show OTP modal
            setShowOtpModal(true);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!otp || otp.length < 6) {
            setError('Please enter the 6-digit code');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const finalData = {
                ...formData,
                occupation: formData.occupation === 'Other' ? customOccupation : formData.occupation,
                otp, // Attach the OTP
            };

            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalData),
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError('File size must be less than 5MB');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 800;
                    const MAX_HEIGHT = 800;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);

                    const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);

                    if (compressedBase64.length > 2.8 * 1024 * 1024) {
                        setError('Image could not be compressed enough. Please choose a smaller and simpler image.');
                        return;
                    }

                    setFormData({ ...formData, profile_image_url: compressedBase64 });
                    setError('');
                };
                img.src = reader.result as string;
            };
            reader.readAsDataURL(file);
        }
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
                <div className="glass-intense neon-border-magenta rounded-2xl p-6 md:p-8 relative overflow-hidden max-h-[85vh] overflow-y-auto scrollbar-hide">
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

                            {/* Step 3: Details — Occupation, Height, Vibe, Music */}
                            {step === 2 && (
                                <motion.div
                                    key="step-2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-5"
                                >
                                    {/* Occupation Pills */}
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Occupation</label>
                                        <PillSelector
                                            options={OCCUPATIONS}
                                            value={formData.occupation}
                                            onChange={(v) => setFormData({ ...formData, occupation: v })}
                                            color="violet"
                                        />
                                        <AnimatePresence>
                                            {formData.occupation === 'Other' && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    exit={{ opacity: 0, height: 0 }}
                                                    className="mt-2 overflow-hidden"
                                                >
                                                    <input
                                                        type="text"
                                                        value={customOccupation}
                                                        onChange={(e) => setCustomOccupation(e.target.value)}
                                                        className="input-neon"
                                                        placeholder="Type your occupation..."
                                                    />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Height Drum Picker */}
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Height</label>
                                        <HeightPicker
                                            feet={heightFeet}
                                            inches={heightInches}
                                            onChangeFeet={setHeightFeet}
                                            onChangeInches={setHeightInches}
                                        />
                                    </div>

                                    {/* Vibe Check */}
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">⚡ Vibe Check</label>
                                        <p className="text-[10px] text-slate-600 mb-2">What energy do you bring?</p>
                                        <MultiPillSelector
                                            options={VIBE_OPTIONS}
                                            values={formData.vibe_tags}
                                            onChange={(v) => setFormData({ ...formData, vibe_tags: v })}
                                            color="cyan"
                                        />
                                    </div>

                                    {/* Music Taste */}
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">🎵 Music Taste</label>
                                        <p className="text-[10px] text-slate-600 mb-2">What do you vibe to?</p>
                                        <MultiPillSelector
                                            options={MUSIC_OPTIONS}
                                            values={formData.music_taste}
                                            onChange={(v) => setFormData({ ...formData, music_taste: v })}
                                            color="pink"
                                        />
                                    </div>

                                    {/* Hobbies (kept) */}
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
                                        <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Profile Photo *</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleFileChange}
                                            className="w-full text-sm text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-magenta-500/10 file:text-pink-400 hover:file:bg-pink-500/20 file:cursor-pointer p-2 glass rounded-xl"
                                        />
                                        <p className="text-[10px] text-slate-500 mt-2">Upload an image from your device (Max 5MB). This is required to play!</p>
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

            {/* OTP Modal */}
            <AnimatePresence>
                {showOtpModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="bg-[var(--surface-0)] border border-pink-500/30 rounded-2xl p-6 md:p-8 w-full max-w-sm relative overflow-hidden"
                            style={{ boxShadow: '0 0 40px rgba(236,72,153,0.15)' }}
                        >
                            {/* Top glow */}
                            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-pink-500 to-transparent" />

                            <h2 className="text-2xl font-black text-white mb-2 text-center">Verify Email</h2>
                            <p className="text-slate-400 text-sm text-center mb-6">
                                We sent a 6-digit code to <span className="text-pink-400 font-semibold">{formData.email}</span>
                            </p>

                            {error && (
                                <div className="mb-4 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center font-medium">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
                                <div>
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                        className="w-full bg-[var(--surface-1)] border border-[var(--glass-border)] rounded-xl py-3 px-4 text-center text-3xl font-black text-white tracking-[0.5em] focus:outline-none focus:border-pink-500/50 transition-colors"
                                        placeholder="000000"
                                        autoFocus
                                    />
                                    <p className="text-[10px] text-slate-500 text-center mt-2">Code expires in 10 minutes</p>
                                </div>

                                <div className="flex gap-2 mt-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowOtpModal(false);
                                            setError('');
                                        }}
                                        className="flex-1 py-3 glass rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isLoading || otp.length < 6}
                                        className="flex-[2] btn-neon btn-neon-magenta py-3 text-sm rounded-xl font-black tracking-wide disabled:opacity-50"
                                    >
                                        {isLoading ? 'Verifying...' : 'Verify & Join'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
