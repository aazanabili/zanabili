import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IContactLog extends Document {
    name: string;
    email: string;
    message: string;
    date: Date;
    ip_address?: string;
    isRead: boolean;
}

const ContactLogSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    date: { type: Date, default: Date.now },
    ip_address: { type: String },
    isRead: { type: Boolean, default: false },
});

// Force a new model registration if the schema changed but server wasn't restarted
export const ContactLog: Model<IContactLog> = mongoose.models.ContactLog_v2 || mongoose.model<IContactLog>('ContactLog_v2', ContactLogSchema, 'contactlogs');
