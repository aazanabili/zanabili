import mongoose, { Schema, Document, Model } from "mongoose";

export interface IService extends Document {
    title: {
        en: string;
        ar: string;
        de: string;
    };
    description: {
        en: string;
        ar: string;
        de: string;
    };
    icon: string;
    order: number;
    isPinned: boolean;
}

const ServiceSchema = new Schema<IService>({
    title: {
        en: { type: String, required: true },
        ar: { type: String, default: "" },
        de: { type: String, default: "" }
    },
    description: {
        en: { type: String, required: true },
        ar: { type: String, default: "" },
        de: { type: String, default: "" }
    },
    icon: { type: String, default: "Code" }, // Default to a safe icon
    order: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
}, { timestamps: true });

// Prevent overwrite model error
if (process.env.NODE_ENV !== 'production') {
    delete mongoose.models.Service;
}

export const Service: Model<IService> = mongoose.models.Service || mongoose.model<IService>("Service", ServiceSchema);
