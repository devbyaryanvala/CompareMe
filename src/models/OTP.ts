import mongoose, { Schema, Document } from 'mongoose';

export interface IOTP extends Document {
    email: string;
    otp: string;
    createdAt: Date;
}

const OTPSchema: Schema = new Schema(
    {
        email: { type: String, required: true },
        otp: { type: String, required: true },
        createdAt: { type: Date, default: Date.now, expires: 600 } // Document expires after 600 seconds (10 minutes)
    },
    { timestamps: {} } // Use {} to just add timestamps if needed, or omit. We need createdAt for TTL.
);

export default mongoose.models.OTP || mongoose.model<IOTP>('OTP', OTPSchema);
