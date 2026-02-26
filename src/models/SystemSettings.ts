import mongoose, { Schema, Document } from 'mongoose';

export interface ISystemSettings extends Document {
    maintenanceMode: boolean;
    broadcastMessage: string;
    broadcastActive: boolean;
    updatedAt: Date;
    createdAt: Date;
}

const SystemSettingsSchema: Schema = new Schema(
    {
        maintenanceMode: { type: Boolean, default: false },
        broadcastMessage: { type: String, default: '' },
        broadcastActive: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export default mongoose.models.SystemSettings || mongoose.model<ISystemSettings>('SystemSettings', SystemSettingsSchema);
