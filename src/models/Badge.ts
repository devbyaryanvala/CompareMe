import mongoose, { Schema, Document } from 'mongoose';

export interface IBadge extends Document {
    name: string;
    description: string;
    icon: string;
    rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';
    createdAt: Date;
    updatedAt: Date;
}

const BadgeSchema: Schema = new Schema(
    {
        name: { type: String, required: true, unique: true },
        description: { type: String, required: true },
        icon: { type: String, required: true },
        rarity: {
            type: String,
            enum: ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'],
            default: 'Common'
        }
    },
    { timestamps: true }
);

export default mongoose.models.Badge || mongoose.model<IBadge>('Badge', BadgeSchema);
