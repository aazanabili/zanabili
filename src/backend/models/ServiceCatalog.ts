import mongoose, { Schema, Document, Model } from "mongoose";

export interface IServiceItem {
    id: string;
    name: { en: string; ar: string; de: string };
    details: { en: string; ar: string; de: string };
    price: string;
}

export interface IServiceCategory {
    id: string;
    icon: string;
    order: number;
    title: { en: string; ar: string; de: string };
    description: { en: string; ar: string; de: string };
    items: IServiceItem[];
}

export interface IServiceCatalog extends Document {
    categories: IServiceCategory[];
}

const ServiceItemSchema = new Schema<IServiceItem>({
    id: { type: String, required: true },
    name: {
        en: { type: String, required: true },
        ar: { type: String, default: "" },
        de: { type: String, default: "" },
    },
    details: {
        en: { type: String, required: true },
        ar: { type: String, default: "" },
        de: { type: String, default: "" },
    },
    price: { type: String, default: "" },
}, { _id: false });

const ServiceCategorySchema = new Schema<IServiceCategory>({
    id: { type: String, required: true },
    icon: { type: String, default: "💻" },
    order: { type: Number, default: 0 },
    title: {
        en: { type: String, required: true },
        ar: { type: String, default: "" },
        de: { type: String, default: "" },
    },
    description: {
        en: { type: String, default: "" },
        ar: { type: String, default: "" },
        de: { type: String, default: "" },
    },
    items: { type: [ServiceItemSchema], default: [] },
}, { _id: false });

const ServiceCatalogSchema = new Schema<IServiceCatalog>({
    categories: { type: [ServiceCategorySchema], default: [] },
}, { timestamps: true });

if (process.env.NODE_ENV !== "production") {
    delete mongoose.models.ServiceCatalog;
}

export const ServiceCatalog: Model<IServiceCatalog> =
    mongoose.models.ServiceCatalog ||
    mongoose.model<IServiceCatalog>("ServiceCatalog", ServiceCatalogSchema);
