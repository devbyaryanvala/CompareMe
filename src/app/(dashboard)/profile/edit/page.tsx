'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { HiPencilAlt } from 'react-icons/hi';
import {
    OCCUPATIONS,
    VIBE_OPTIONS,
    MUSIC_OPTIONS,
    HOBBY_OPTIONS,
    PillSelector,
    MultiPillSelector,
    HeightPicker
} from '@/components/ui/Selectors';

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
        account_privacy: 'public',
    });

    // Custom/Complex states
    const [customOccupation, setCustomOccupation] = useState('');
    const [heightFeet, setHeightFeet] = useState(5);
    const [heightInches, setHeightInches] = useState(7);
    const [vibeTags, setVibeTags] = useState<string[]>([]);
    const [musicTaste, setMusicTaste] = useState<string[]>([]);
    const [hobbiesList, setHobbiesList] = useState<string[]>([]);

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
                        account_privacy: data.user.account_privacy || 'public',
                    });

                    // Handle Height parsing
                    if (data.user.height) {
                        const match = data.user.height.match(/(\d+)'(\d+)"/);
                        if (match) {
                            setHeightFeet(parseInt(match[1]));
                            setHeightInches(parseInt(match[2]));
                        }
                    }

                    // Handle Occupation
                    const dbOcc = data.user.occupation || '';
                    if (dbOcc && !OCCUPATIONS.includes(dbOcc)) {
                        setFormData(prev => ({ ...prev, occupation: 'Other' }));
                        setCustomOccupation(dbOcc);
                    } else {
                        setFormData(prev => ({ ...prev, occupation: dbOcc }));
                    }

                    // Handle Arrays
                    setVibeTags(data.user.vibe_tags || []);
                    setMusicTaste(data.user.music_taste || []);
                    setHobbiesList(
                        Array.isArray(data.user.hobbies)
                            ? data.user.hobbies
                            : (data.user.hobbies ? data.user.hobbies.split(',').map((s: string) => s.trim()) : [])
                    );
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.profile_image_url) {
            setError('Profile photo is mandatory');
            return;
        }

        setSaving(true);
        setError('');

        try {
            const payload = {
                ...formData,
                occupation: formData.occupation === 'Other' ? customOccupation : formData.occupation,
                height: `${heightFeet}'${heightInches}"`,
                vibe_tags: vibeTags,
                music_taste: musicTaste,
                hobbies: hobbiesList.join(', '),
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
                <div className="w-12 h-12 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto pb-24 md:pb-6"
        >
            <div className="card-elevated rounded-2xl p-8">

                <h1 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                    <HiPencilAlt className="text-violet-400" size={28} /> Edit Profile
                </h1>

                {/* Live Avatar Preview */}
                {formData.profile_image_url && (
                    <div className="flex justify-center mb-6">
                        <div
                            className="w-20 h-20 rounded-full overflow-hidden"
                            style={{
                                border: '2px solid var(--accent)',
                            }}
                        >
                            <img src={formData.profile_image_url} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mb-6 p-4 card rounded-xl text-red-300 text-sm" style={{ borderColor: 'rgba(239,68,68,0.2)' }}>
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
                            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Account Privacy</label>
                            <select
                                name="account_privacy"
                                value={formData.account_privacy}
                                onChange={handleChange}
                                className="input-neon"
                            >
                                <option value="public">Public</option>
                                <option value="private">Private</option>
                            </select>
                            <p className="text-[10px] text-slate-500 mt-1">If Private, users must request to follow you.</p>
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

                        <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Occupation</label>
                            <PillSelector
                                options={OCCUPATIONS}
                                value={formData.occupation}
                                onChange={(val) => setFormData({ ...formData, occupation: val })}
                                color="cyan"
                            />
                            {formData.occupation === 'Other' && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-3"
                                >
                                    <input
                                        type="text"
                                        value={customOccupation}
                                        onChange={(e) => setCustomOccupation(e.target.value)}
                                        className="input-neon"
                                        placeholder="Type your occupation..."
                                        autoFocus
                                    />
                                </motion.div>
                            )}
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Height</label>
                            <HeightPicker
                                feet={heightFeet}
                                inches={heightInches}
                                onChangeFeet={setHeightFeet}
                                onChangeInches={setHeightInches}
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Vibe Check</label>
                            <MultiPillSelector
                                options={VIBE_OPTIONS}
                                values={vibeTags}
                                onChange={setVibeTags}
                                color="cyan"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Music Taste</label>
                            <MultiPillSelector
                                options={MUSIC_OPTIONS}
                                values={musicTaste}
                                onChange={setMusicTaste}
                                color="pink"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Hobbies & Interests</label>
                        <MultiPillSelector
                            options={HOBBY_OPTIONS}
                            values={hobbiesList}
                            onChange={setHobbiesList}
                            color="green"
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
                        <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Profile Photo *</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="w-full text-sm text-[var(--text-secondary)] file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[var(--accent-muted)] file:text-[var(--accent)] hover:file:opacity-80 file:cursor-pointer p-2 card rounded-xl"
                        />
                        <p className="text-[10px] text-slate-500 mt-2">Upload an image from your device (Max 5MB). Existing photo is kept if left empty.</p>
                    </div>

                    <div className="flex justify-end gap-3 mt-8 pt-5 border-t border-[var(--border)]">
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
