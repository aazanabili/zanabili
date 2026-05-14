import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITestimonial extends Document {
    clientName: {
        en: string;
        ar: string;
        de: string;
    };
    clientTitle: {
        en: string;
        ar: string;
        de: string;
    };
    content: {
        en: string;
        ar: string;
        de: string;
    };
    clientImage?: string;
    rating: number; // 1-5
    isPublished: boolean;
    order: number;
    isPinned: boolean;
    projectName?: string;
    createdAt: Date;
    updatedAt: Date;
}

const TestimonialSchema: Schema = new Schema({
    clientName: {
        en: { type: String, required: true },
        ar: { type: String, default: '' },
        de: { type: String, default: '' },
    },
    clientTitle: {
        en: { type: String, default: '' },
        ar: { type: String, default: '' },
        de: { type: String, default: '' },
    },
    content: {
        en: { type: String, required: true },
        ar: { type: String, default: '' },
        de: { type: String, default: '' },
    },
    clientImage: { type: String },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    isPinned: { type: Boolean, default: false },
    projectName: { type: String },
}, { timestamps: true });

export const Testimonial: Model<ITestimonial> =
    mongoose.models.Testimonial ||
    mongoose.model<ITestimonial>('Testimonial', TestimonialSchema, 'testimonials');
