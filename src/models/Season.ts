import mongoose, { Schema, Document } from 'mongoose';

export interface ISeason extends Document {
    name: string; // e.g. "Season 1: Neon Genesis"
    number: number;
    startDate: Date;
    endDate: Date;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const SeasonSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        number: { type: Number, required: true, unique: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        isActive: { type: Boolean, default: false }
    },
    { timestamps: true }
);

export default mongoose.models.Season || mongoose.model<ISeason>('Season', SeasonSchema);
