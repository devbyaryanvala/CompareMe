import mongoose, { Schema, Document } from 'mongoose';

export interface IFollowRequest extends Document {
    sender_id: mongoose.Types.ObjectId;
    receiver_id: mongoose.Types.ObjectId;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: Date;
    updatedAt: Date;
    expireAt: Date;
}

const FollowRequestSchema: Schema = new Schema(
    {
        sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        receiver_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
        expireAt: {
            type: Date,
            // 30 days expiry for pending requests
            default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
    },
    { timestamps: true }
);

// Prevent duplicate pending requests from the same user to the same receiver
FollowRequestSchema.index({ sender_id: 1, receiver_id: 1 }, { unique: true, partialFilterExpression: { status: 'pending' } });

// TTL index to automatically delete expired requests
FollowRequestSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.FollowRequest || mongoose.model<IFollowRequest>('FollowRequest', FollowRequestSchema);
