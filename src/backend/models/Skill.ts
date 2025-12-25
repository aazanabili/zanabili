import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISkill extends Document {
    name: {
        en: string;
        ar: string;
        de: string;
    };
    icon: string;
    proficiency: number;
    category: string;
    image: string;
    description: {
        en: string;
        ar: string;
        de: string;
    };
    order: number;
    isPinned: boolean;
}

const SkillSchema: Schema = new Schema({
    name: {
        en: { type: String, required: true },
        ar: { type: String, default: '' },
        de: { type: String, default: '' }
    },
    icon: { type: String, required: false },
    image: { type: String, required: false },
    proficiency: { type: Number, required: true, min: 0, max: 100 },
    category: {
        type: String,
        required: true,
    },
    description: {
        en: { type: String, default: '' },
        ar: { type: String, default: '' },
        de: { type: String, default: '' }
    },
    order: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
}, { timestamps: true });

// Force re-compilation of the model in development
if (process.env.NODE_ENV !== 'production') {
    delete mongoose.models.Skill_v3;
}

// Bump version to v3 to ensure schema update
export const Skill: Model<ISkill> = mongoose.models.Skill_v3 || mongoose.model<ISkill>('Skill_v3', SkillSchema, 'skills');
