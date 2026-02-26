import mongoose, { Schema, Document } from 'mongoose';

export interface IRating extends Document {
    rater_id: mongoose.Types.ObjectId;
    target_id: mongoose.Types.ObjectId;
    attractiveness: number;
    personality: number;
    intelligence: number;
    humor: number;
    vibe: number;
    createdAt: Date;
    updatedAt: Date;
}

const RatingSchema: Schema = new Schema(
    {
        rater_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        target_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        attractiveness: { type: Number, required: true, min: 1, max: 10 },
        personality: { type: Number, required: true, min: 1, max: 10 },
        intelligence: { type: Number, required: true, min: 1, max: 10 },
        humor: { type: Number, required: true, min: 1, max: 10 },
        vibe: { type: Number, required: true, min: 1, max: 10 },
    },
    { timestamps: true }
);

// Ensure a user can only rate another user once
RatingSchema.index({ rater_id: 1, target_id: 1 }, { unique: true });

export default mongoose.models.Rating || mongoose.model<IRating>('Rating', RatingSchema);
