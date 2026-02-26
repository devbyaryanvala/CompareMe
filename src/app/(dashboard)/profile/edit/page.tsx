'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

export default function EditProfilePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        display_name: '',
        age: '',
        gender: '',
        bio: '',
        location: '',
        profile_image_url: '',
        occupation: '',
        hobbies: '',
        looking_for: '',
        height: '',
    });

    useEffect(() => {
        async function fetchProfile() {
            try {
                const res = await fetch('/api/users/profile');
                if (res.ok) {
                    const data = await res.json();
                    setFormData({
                        display_name: data.user.display_name || '',
                        age: data.user.age || '',
                        gender: data.user.gender || '',
                        bio: data.user.bio || '',
                        location: data.user.location || '',
                        profile_image_url: data.user.profile_image_url || '',
                        occupation: data.user.occupation || '',
                        hobbies: data.user.hobbies || '',
                        looking_for: data.user.looking_for || '',
                        height: data.user.height || '',
                    });
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const payload = {
                ...formData,
                age: formData.age ? parseInt(formData.age, 10) : undefined,
            };

            const res = await fetch('/api/users/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                throw new Error('Failed to update profile');
            }

            router.push('/profile');
            router.refresh();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="w-12 h-12 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto pb-24 md:pb-6"
        >
            <div className="glass neon-border-violet rounded-2xl p-8 relative overflow-hidden">
                {/* Top glow line */}
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

                <h1 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                    <span className="text-violet-400">✏️</span> Edit Profile
                </h1>

                {/* Live Avatar Preview */}
                {formData.profile_image_url && (
                    <div className="flex justify-center mb-6">
                        <div
                            className="w-20 h-20 rounded-full overflow-hidden"
                            style={{
                                border: '2px solid var(--neon-violet)',
                                boxShadow: '0 0 15px rgba(139,92,246,0.25)',
                            }}
                        >
                            <img src={formData.profile_image_url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mb-6 p-4 glass rounded-xl text-red-300 text-sm" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Display Name</label>
                            <input
                                type="text"
                                name="display_name"
                                value={formData.display_name}
                                onChange={handleChange}
                                className="input-neon"
                                placeholder="Your cool moniker"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Age</label>
                            <input
                                type="number"
                                name="age"
                                value={formData.age}
                                onChange={handleChange}
                                min="13"
                                max="120"
                                className="input-neon"
                                placeholder="18"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Gender</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="input-neon"
                            >
                                <option value="">Select Gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="non-binary">Non-binary</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Location</label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                className="input-neon"
                                placeholder="City, Country"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Occupation</label>
                            <input
                                type="text"
                                name="occupation"
                                value={formData.occupation}
                                onChange={handleChange}
                                className="input-neon"
                                placeholder="e.g. Designer"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Height</label>
                            <input
                                type="text"
                                name="height"
                                value={formData.height}
                                onChange={handleChange}
                                className="input-neon"
                                placeholder="e.g. 5'10&quot; or 178cm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Looking For</label>
                            <select
                                name="looking_for"
                                value={formData.looking_for}
                                onChange={handleChange}
                                className="input-neon"
                            >
                                <option value="">Select</option>
                                <option value="friends">Friends</option>
                                <option value="dating">Dating</option>
                                <option value="networking">Networking</option>
                                <option value="just fun">Just checking it out</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Hobbies & Interests</label>
                        <textarea
                            name="hobbies"
                            value={formData.hobbies}
                            onChange={handleChange}
                            rows={2}
                            className="input-neon resize-none"
                            placeholder="Gaming, Hiking, Coding..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Bio</label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={4}
                            className="input-neon resize-none"
                            placeholder="Tell the world who you are..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Profile Image URL</label>
                        <input
                            type="url"
                            name="profile_image_url"
                            value={formData.profile_image_url}
                            onChange={handleChange}
                            className="input-neon"
                            placeholder="https://example.com/avatar.jpg"
                        />
                        <p className="text-[10px] text-slate-600 mt-1.5">Paste a direct image link (imgur, etc).</p>
                    </div>

                    <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-[var(--glass-border)]">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-6 py-3 glass rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-neon px-8 py-3 rounded-xl text-sm font-black tracking-wide disabled:opacity-50"
                        >
                            {saving ? (
                                <span className="flex items-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Saving...
                                </span>
                            ) : 'Save Profile'}
                        </button>
                    </div>
                </form>
            </div>
        </motion.div>
    );
}
