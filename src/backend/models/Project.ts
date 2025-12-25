import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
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
    tech_stack: string[];
    live_url?: string;
    repo_url?: string;
    image: string;
    slug: string;
    order: number;
    isPinned: boolean;
}

const ProjectSchema: Schema = new Schema({
    title: {
        en: { type: String, required: true },
        ar: { type: String, default: '' },
        de: { type: String, default: '' }
    },
    slug: { type: String, unique: true, sparse: true },
    description: {
        en: { type: String, default: '' },
        ar: { type: String, default: '' },
        de: { type: String, default: '' }
    },
    tech_stack: { type: [String], required: true },
    live_url: { type: String },
    repo_url: { type: String },
    image: { type: String, required: true },
    order: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
}, { timestamps: true });

// Force re-compilation
if (process.env.NODE_ENV !== 'production') {
    delete mongoose.models.Project_v2;
}

export const Project: Model<IProject> = mongoose.models.Project_v2 || mongoose.model<IProject>('Project_v2', ProjectSchema, 'projects');
