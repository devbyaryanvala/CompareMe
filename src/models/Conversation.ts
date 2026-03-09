import mongoose, { Schema, Document } from 'mongoose';

export interface IConversation extends Document {
    participants: mongoose.Types.ObjectId[];
    last_message: string;
    last_message_at: Date;
    unread_counts: Map<string, number>;
    createdAt: Date;
    updatedAt: Date;
}

const ConversationSchema: Schema = new Schema(
    {
        participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
        last_message: { type: String, default: '' },
        last_message_at: { type: Date, default: Date.now },

        // This acts as a dictionary: { "userId": count }
        // E.g. { "64abcd...": 2, "64bcde...": 0 }
        unread_counts: {
            type: Map,
            of: Number,
            default: {}
        }
    },
    { timestamps: true }
);

// Ensure query efficiency when looking for a user's conversations
ConversationSchema.index({ participants: 1, last_message_at: -1 });

export default mongoose.models.Conversation || mongoose.model<IConversation>('Conversation', ConversationSchema);
