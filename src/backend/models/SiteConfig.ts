import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISiteConfig extends Document {
    section: string;
    content: any;
}

const SiteConfigSchema = new Schema<ISiteConfig>({
    section: {
        type: String,
        required: true,
        unique: true,
        default: 'hero'
    },
    content: {
        type: Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });

// Prevent overwrite model error
if (process.env.NODE_ENV !== 'production') {
    delete mongoose.models.SiteConfig;
}

export const SiteConfig: Model<ISiteConfig> = mongoose.models.SiteConfig || mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);
