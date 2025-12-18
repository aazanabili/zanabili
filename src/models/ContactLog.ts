import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IContactLog extends Document {
    name: string;
    email: string;
    message: string;
    date: Date;
    ip_address?: string;
}

const ContactLogSchema: Schema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    date: { type: Date, default: Date.now },
    ip_address: { type: String },
});

export const ContactLog: Model<IContactLog> = mongoose.models.ContactLog || mongoose.model<IContactLog>('ContactLog', ContactLogSchema);
