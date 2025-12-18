import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
    title: string;
    description: Map<string, string>; // Localized description
    tech_stack: string[];
    live_url?: string;
    repo_url?: string;
    image: string;
}

const ProjectSchema: Schema = new Schema({
    title: { type: String, required: true },
    description: { type: Map, of: String, required: true },
    tech_stack: { type: [String], required: true },
    live_url: { type: String },
    repo_url: { type: String },
    image: { type: String, required: true },
});

export const Project: Model<IProject> = mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
