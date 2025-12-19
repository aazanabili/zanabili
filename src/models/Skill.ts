import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISkill extends Document {
    name: string;
    icon: string; // URL or Lucide icon name
    proficiency: number; // 0-100
    category: 'frontend' | 'backend' | 'tools' | 'other';
    language_content: Map<string, { description: string }>; // Key: 'en', 'ar', 'de'
}

const SkillSchema: Schema = new Schema({
    name: { type: String, required: true },
    icon: { type: String, required: false }, // Optional if image is provided
    image: { type: String, required: false }, // New Image URL field
    proficiency: { type: Number, required: true, min: 0, max: 100 },
    category: {
        type: String,
        required: true,
        // enum: ['frontend', 'backend', 'tools', 'other'] // Removed to allow freeform categories
    },
    // Use Object instead of Map for better JSON serialization support in Next.js
    description: {
        en: { type: String },
        ar: { type: String },
        de: { type: String }
    }
});

// Force re-compilation of the model in development to ensure schema changes are applied
if (process.env.NODE_ENV !== 'production') {
    delete mongoose.models.Skill;
}

export const Skill: Model<ISkill> = mongoose.models.Skill_v2 || mongoose.model<ISkill>('Skill_v2', SkillSchema, 'skills');
