import mongoose, { Schema, Document } from 'mongoose';

export interface ISeasonHistory extends Document {
    user: mongoose.Types.ObjectId;
    season: mongoose.Types.ObjectId;
    finalRank: number; // e.g. 1
    finalTier: 'Bronze' | 'Silver' | 'Gold' | 'Neon' | 'Quantum';
    finalXp: number;
    createdAt: Date;
    updatedAt: Date;
}

const SeasonHistorySchema: Schema = new Schema(
    {
        user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        season: { type: Schema.Types.ObjectId, ref: 'Season', required: true },
        finalRank: { type: Number, required: true },
        finalTier: {
            type: String,
            enum: ['Bronze', 'Silver', 'Gold', 'Neon', 'Quantum'],
            required: true
        },
        finalXp: { type: Number, required: true }
    },
    { timestamps: true }
);

SeasonHistorySchema.index({ user: 1, season: 1 }, { unique: true });

export default mongoose.models.SeasonHistory || mongoose.model<ISeasonHistory>('SeasonHistory', SeasonHistorySchema);
