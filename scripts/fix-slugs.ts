import dbConnect from "../src/backend/lib/db";
import { Project } from "../src/backend/models/Project";
import mongoose from "mongoose";
import * as dotenv from "dotenv";

dotenv.config();

function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
}

async function migrate() {
    console.log("Starting migration...");
    await dbConnect();

    const projects = await Project.find({ slug: { $exists: false } });
    console.log(`Found ${projects.length} projects without slugs.`);

    for (const project of projects) {
        const titleEn = project.title?.en || "Project";
        const baseSlug = generateSlug(titleEn);
        let slug = baseSlug;
        let counter = 1;

        while (await Project.findOne({ slug, _id: { $ne: project._id } })) {
            slug = `${baseSlug}-${counter}`;
            counter++;
        }

        project.slug = slug;
        await project.save();
        console.log(`Generated slug "${slug}" for project: ${titleEn}`);
    }

    console.log("Migration complete.");
    process.exit(0);
}

migrate().catch(err => {
    console.error(err);
    process.exit(1);
});
