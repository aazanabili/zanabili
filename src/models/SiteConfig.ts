import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISiteConfig extends Document {
    section: string;
    content: {
        title?: {
            en: string;
            ar: string;
            de: string;
        };
        subtitle?: {
            en: string;
            ar: string;
            de: string;
        };
        // Extendable for other sections if needed
        [key: string]: any;
    };
}

const SiteConfigSchema = new Schema<ISiteConfig>({
    section: {
        type: String,
        required: true,
        unique: true,
        default: 'hero'
    },
    content: {
        title: {
            en: { type: String, default: "" },
            ar: { type: String, default: "" },
            de: { type: String, default: "" }
        },
        subtitle: {
            en: { type: String, default: "" },
            ar: { type: String, default: "" },
            de: { type: String, default: "" }
        }
    }
}, { timestamps: true });

// Prevent overwrite model error
if (process.env.NODE_ENV !== 'production') {
    delete mongoose.models.SiteConfig;
}

export const SiteConfig: Model<ISiteConfig> = mongoose.models.SiteConfig || mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);
