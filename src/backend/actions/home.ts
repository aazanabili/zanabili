"use server";

import dbConnect from "@/backend/lib/db";
import { Skill } from "@/backend/models/Skill";
import { Project } from "@/backend/models/Project";
import { Service } from "@/backend/models/Service";

export async function getPublicData(locale: string) {
    await dbConnect();

    // Lean queries for performance
    const skills = await Skill.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();
    const projects = await Project.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();
    const services = await Service.find({}).sort({ isPinned: -1, order: 1, createdAt: -1, _id: -1 }).lean();

    return {
        skills: JSON.parse(JSON.stringify(skills)),
        projects: JSON.parse(JSON.stringify(projects)),
        services: JSON.parse(JSON.stringify(services)),
    };
}
