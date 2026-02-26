import mongoose, { Schema, Document } from 'mongoose';

export interface IComparison extends Document {
    rater_id: mongoose.Types.ObjectId;
    user1_id: mongoose.Types.ObjectId;
    user2_id: mongoose.Types.ObjectId;
    ratings: {
        user1: {
            attractiveness: number;
            personality: number;
            intelligence: number;
            humor: number;
            vibe: number;
        };
        user2: {
            attractiveness: number;
            personality: number;
            intelligence: number;
            humor: number;
            vibe: number;
        };
    };
    winner_id: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const RatingSubSchema = {
    attractiveness: { type: Number, required: true, min: 1, max: 5 },
    personality: { type: Number, required: true, min: 1, max: 5 },
    intelligence: { type: Number, required: true, min: 1, max: 5 },
    humor: { type: Number, required: true, min: 1, max: 5 },
    vibe: { type: Number, required: true, min: 1, max: 5 },
};

const ComparisonSchema: Schema = new Schema(
    {
        rater_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        user1_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        user2_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        ratings: {
            user1: RatingSubSchema,
            user2: RatingSubSchema,
        },
        winner_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

ComparisonSchema.index({ rater_id: 1, user1_id: 1, user2_id: 1 }, { unique: true });

export default mongoose.models.Comparison || mongoose.model<IComparison>('Comparison', ComparisonSchema);
