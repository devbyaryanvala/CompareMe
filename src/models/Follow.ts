import mongoose, { Schema, Document } from 'mongoose';

export interface IFollow extends Document {
    follower_id: mongoose.Types.ObjectId;
    following_id: mongoose.Types.ObjectId;
    createdAt: Date;
}

const FollowSchema: Schema = new Schema(
    {
        follower_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        following_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    {
        timestamps: { createdAt: true, updatedAt: false } // We mostly just care when they followed
    }
);

// A user can only follow another user once
FollowSchema.index({ follower_id: 1, following_id: 1 }, { unique: true });

// Optimize lookups for "who is following me" and "who am I following"
FollowSchema.index({ following_id: 1, follower_id: 1 });

export default mongoose.models.Follow || mongoose.model<IFollow>('Follow', FollowSchema);
