"use server";

import dbConnect from "@/lib/db";
import { Skill, ISkill } from "@/models/Skill";
import { Project, IProject } from "@/models/Project";
import { revalidatePath } from "next/cache";

// --- Skills ---
export async function getSkills() {
    await dbConnect();
    const skills = await Skill.find({}).lean();
    return JSON.parse(JSON.stringify(skills));
}

export async function addSkill(data: any) {
    await dbConnect();
    await Skill.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function deleteSkill(id: string) {
    await dbConnect();
    await Skill.findByIdAndDelete(id);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function updateSkill(id: string, data: any) {
    await dbConnect();
    await Skill.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
}

// --- Projects ---
export async function getProjects() {
    await dbConnect();
    const projects = await Project.find({}).lean();
    return JSON.parse(JSON.stringify(projects));
}

export async function addProject(data: any) {
    await dbConnect();
    await Project.create(data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function updateProject(id: string, data: any) {
    await dbConnect();
    await Project.findByIdAndUpdate(id, data);
    revalidatePath("/");
    revalidatePath("/admin");
}

export async function deleteProject(id: string) {
    await dbConnect();
    await Project.findByIdAndDelete(id);
    revalidatePath("/");
    revalidatePath("/admin");
}
