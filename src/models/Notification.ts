import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
    user_id: mongoose.Types.ObjectId;
    category: string;
    seen: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const NotificationSchema: Schema = new Schema(
    {
        user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        category: { type: String, required: true },
        seen: { type: Boolean, default: false },
    },
    { timestamps: true }
);

NotificationSchema.index({ user_id: 1, seen: 1 });

export default mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
