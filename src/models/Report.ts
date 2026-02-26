import mongoose, { Schema, Document } from 'mongoose';

export interface IReport extends Document {
    reporter: mongoose.Types.ObjectId;
    reportedUser: mongoose.Types.ObjectId;
    reason: 'Inappropriate Profile Photo' | 'Fake Profile' | 'Harassment' | 'Spam' | 'Other';
    context?: string;
    status: 'Pending' | 'Resolved' | 'Dismissed';
    createdAt: Date;
    updatedAt: Date;
}

const ReportSchema: Schema = new Schema(
    {
        reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        reportedUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        reason: {
            type: String,
            enum: ['Inappropriate Profile Photo', 'Fake Profile', 'Harassment', 'Spam', 'Other'],
            required: true
        },
        context: { type: String },
        status: {
            type: String,
            enum: ['Pending', 'Resolved', 'Dismissed'],
            default: 'Pending'
        }
    },
    { timestamps: true }
);

export default mongoose.models.Report || mongoose.model<IReport>('Report', ReportSchema);
