import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Localized Strings
interface LocalizedString {
    en: string;
    ar: string;
    de: string;
}

export interface IBlogPost extends Document {
    title: LocalizedString;
    content: LocalizedString;
    slug: string; // Unique identifier for the URL (usually based on EN title)
    coverImage?: string;
    author?: string;
    published: boolean;
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

const BlogPostSchema: Schema = new Schema(
    {
        title: {
            en: { type: String, required: true },
            ar: { type: String, default: "" },
            de: { type: String, default: "" },
        },
        content: {
            en: { type: String, required: true }, // HTML content
            ar: { type: String, default: "" },
            de: { type: String, default: "" },
        },
        slug: { type: String, required: true, unique: true },
        coverImage: { type: String },
        author: { type: String },
        published: { type: Boolean, default: false },
        tags: [{ type: String }],
    },
    {
        timestamps: true, // Automatically manages createdAt and updatedAt
    }
);

// Prevent reconfiguration of the model if it's already compiled
const BlogPost: Model<IBlogPost> =
    mongoose.models.BlogPost || mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);

export default BlogPost;
