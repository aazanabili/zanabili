import dbConnect from "../src/backend/lib/db";
import { Project } from "../src/backend/models/Project";
import BlogPost from "../src/backend/models/BlogPost";

async function checkSlugs() {
    await dbConnect();
    const projects = await Project.find({}, 'slug').lean();
    const posts = await BlogPost.find({}, 'slug').lean();

    console.log("Project Slugs:", projects.map(p => p.slug));
    console.log("Post Slugs:", posts.map(p => p.slug));
    process.exit(0);
}

checkSlugs().catch(err => {
    console.error(err);
    process.exit(1);
});
