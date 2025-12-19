"use server";

import dbConnect from "@/backend/lib/db";
import { Skill } from "@/backend/models/Skill";
import { Project } from "@/backend/models/Project";

export async function getPublicData(locale: string) {
    await dbConnect();

    // Lean queries for performance
    const skills = await Skill.find({}).lean();
    const projects = await Project.find({}).lean();

    return {
        skills: JSON.parse(JSON.stringify(skills)),
        projects: JSON.parse(JSON.stringify(projects)),
    };
}
