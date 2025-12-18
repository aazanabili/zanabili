import { AddSkillDialog } from "@/components/admin/AddSkillDialog";
import { AddProjectDialog } from "@/components/admin/AddProjectDialog";
import { EditSkillDialog } from "@/components/admin/EditSkillDialog";
import { EditProjectDialog } from "@/components/admin/EditProjectDialog";
import { getSkills, getProjects, deleteSkill, deleteProject } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { logoutAdmin } from "@/actions/auth";
import Link from "next/link";

export default async function AdminDashboard() {
    const skills = await getSkills();
    const projects = await getProjects();

    return (
        <div className="container mx-auto p-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                <div className="flex gap-4">
                    <Link href="/"><Button variant="outline">Go Home</Button></Link>
                    <form action={logoutAdmin}><Button variant="destructive">Logout</Button></form>
                </div>
            </div>

            <Tabs defaultValue="skills">
                <TabsList>
                    <TabsTrigger value="skills">Skills</TabsTrigger>
                    <TabsTrigger value="projects">Projects</TabsTrigger>
                </TabsList>

                <TabsContent value="skills">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>All Skills</CardTitle>
                            {/* Placeholder for Add Skill Modal trigger */}
                            <AddSkillDialog />
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4">
                                {skills.map((skill: any) => (
                                    <div key={skill._id} className="flex items-center justify-between border p-4 rounded">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-neutral-800 rounded flex items-center justify-center">?</div>
                                            <div>
                                                <p className="font-bold">{skill.name}</p>
                                                <p className="text-sm text-neutral-400">{skill.category}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <EditSkillDialog skill={skill} />
                                            <form action={async () => {
                                                "use server";
                                                await deleteSkill(skill._id);
                                            }}>
                                                <Button variant="ghost" size="sm" className="text-red-500">Delete</Button>
                                            </form>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="projects">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>All Projects</CardTitle>
                            {/* Placeholder for Add Project Modal trigger */}
                            <AddProjectDialog />
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4">
                                {projects.map((project: any) => (
                                    <div key={project._id} className="flex items-center justify-between border p-4 rounded">
                                        <div>
                                            <p className="font-bold">{project.title}</p>
                                            <p className="text-sm text-neutral-400">{project.tech_stack?.join(", ")}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <EditProjectDialog project={project} />
                                            <form action={async () => {
                                                "use server";
                                                await deleteProject(project._id);
                                            }}>
                                                <Button variant="ghost" size="sm" className="text-red-500">Delete</Button>
                                            </form>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
