import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
    conversation_id: mongoose.Types.ObjectId;
    sender_id: mongoose.Types.ObjectId;
    content: string;
    type: 'text' | 'image' | 'gif';
    read_by: mongoose.Types.ObjectId[];
    reactions: {
        emoji: string;
        user_id: mongoose.Types.ObjectId;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const MessageSchema: Schema = new Schema(
    {
        conversation_id: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
        sender_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        content: { type: String, required: true },
        type: { type: String, enum: ['text', 'image', 'gif'], default: 'text' },

        // Who has seen this specific message
        read_by: [{ type: Schema.Types.ObjectId, ref: 'User' }],

        // Simple reactions array
        reactions: [
            {
                emoji: { type: String, required: true },
                user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true }
            }
        ]
    },
    { timestamps: true }
);

// Optimize looking up messages within a conversation and sorting by time
MessageSchema.index({ conversation_id: 1, createdAt: -1 });

export default mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);
