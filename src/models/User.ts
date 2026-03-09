import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    username: string;
    email: string;
    password?: string;
    display_name?: string;
    age?: number;
    gender?: string;
    bio?: string;
    profile_image_url?: string;
    location?: string;
    occupation?: string;
    hobbies?: string;
    looking_for?: string;
    height?: string;
    vibe_tags?: string[];
    music_taste?: string[];
    role: 'user' | 'admin';
    status: 'active' | 'suspended' | 'banned';
    xp: number;
    level: number;
    blocked_users: mongoose.Types.ObjectId[];
    account_privacy: 'public' | 'private';
    message_privacy: 'mutual' | 'everyone';
    followers_count: number;
    following_count: number;
    badges: {
        badge: mongoose.Types.ObjectId;
        awardedAt: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema: Schema = new Schema(
    {
        username: { type: String, required: true, unique: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true, select: false }, // don't return by default
        display_name: { type: String },
        age: { type: Number },
        gender: { type: String },
        bio: { type: String },
        profile_image_url: { type: String },
        location: { type: String },
        occupation: { type: String },
        hobbies: { type: String },
        looking_for: { type: String },
        height: { type: String },
        vibe_tags: [{ type: String }],
        music_taste: [{ type: String }],
        role: { type: String, enum: ['user', 'admin'], default: 'user' },
        status: { type: String, enum: ['active', 'suspended', 'banned'], default: 'active' },
        xp: { type: Number, default: 0 },
        level: { type: Number, default: 1 },
        blocked_users: [{ type: Schema.Types.ObjectId, ref: 'User' }],
        account_privacy: { type: String, enum: ['public', 'private'], default: 'public' },
        message_privacy: { type: String, enum: ['mutual', 'everyone'], default: 'mutual' },
        followers_count: { type: Number, default: 0 },
        following_count: { type: Number, default: 0 },
        badges: [
            {
                badge: { type: Schema.Types.ObjectId, ref: 'Badge' },
                awardedAt: { type: Date, default: Date.now }
            }
        ],
    },
    { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
