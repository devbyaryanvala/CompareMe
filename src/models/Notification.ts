import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
    recipient: mongoose.Types.ObjectId;
    type: 'RatingReceived' | 'BadgeEarned' | 'SystemMessage' | 'FriendRequest';
    title: string;
    message: string;
    read: boolean;
    metadata?: any;
    createdAt: Date;
    updatedAt: Date;
}

const NotificationSchema: Schema = new Schema(
    {
        recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        type: {
            type: String,
            enum: ['RatingReceived', 'BadgeEarned', 'SystemMessage', 'FriendRequest'],
            required: true
        },
        title: { type: String, required: true },
        message: { type: String, required: true },
        read: { type: Boolean, default: false },
        metadata: { type: Schema.Types.Mixed }
    },
    { timestamps: true }
);

NotificationSchema.index({ recipient: 1, read: 1 });

export default mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
