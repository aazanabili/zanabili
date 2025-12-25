"use client";

import { useState } from "react";
import { Button } from "@/frontend/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/frontend/components/ui/card";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { exportBackup, restoreBackup } from "@/backend/actions/backup";
import { Download, Upload, AlertTriangle, Database } from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/frontend/components/ui/alert-dialog";

export function BackupManager() {
    const [loading, setLoading] = useState(false);
    const [restoreFile, setRestoreFile] = useState<File | null>(null);
    const [showRestoreAlert, setShowRestoreAlert] = useState(false);

    const handleExport = async () => {
        setLoading(true);
        try {
            const result = await exportBackup();
            if (result.success && result.backup) {
                const blob = new Blob([result.backup], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `backup-${new Date().toISOString().slice(0, 10)}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            } else {
                alert("Failed to export backup: " + result.error);
            }
        } catch (error) {
            console.error(error);
            alert("An error occurred during export.");
        } finally {
            setLoading(false);
        }
    };

    const handleRestoreClick = () => {
        if (!restoreFile) return;
        setShowRestoreAlert(true);
    };

    const confirmRestore = async () => {
        if (!restoreFile) return;
        setLoading(true);
        setShowRestoreAlert(false); // Close dialog immediately

        const reader = new FileReader();
        reader.onload = async (e) => {
            const content = e.target?.result as string;
            try {
                const result = await restoreBackup(content);
                if (result.success) {
                    alert("Database restored successfully!");
                    setRestoreFile(null);
                    // Optional: reload page to reflect changes
                    window.location.reload();
                } else {
                    alert("Failed to restore backup: " + result.error);
                }
            } catch (error) {
                console.error(error);
                alert("An error occurred during restore.");
            } finally {
                setLoading(false);
            }
        };
        reader.readAsText(restoreFile);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Database Backup & Restore
                </CardTitle>
                <CardDescription>
                    Export a full JSON backup of your database or restore from a previous backup.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label className="font-semibold">Export Data</Label>
                    <p className="text-sm text-muted-foreground mb-2">
                        Download a JSON file containing all blog posts, projects, skills, services, and settings.
                    </p>
                    <Button onClick={handleExport} disabled={loading} variant="outline" className="w-full sm:w-auto">
                        <Download className="mr-2 h-4 w-4" />
                        {loading ? "Exporting..." : "Download Backup"}
                    </Button>
                </div>

                <div className="border-t pt-6 space-y-4">
                    <Label className="font-semibold text-red-500 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        Danger Zone: Restore Data
                    </Label>
                    <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-md space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Restoring a backup will <strong>permanently delete</strong> all current data and replace it with the backup content. This action cannot be undone.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                            <Input
                                type="file"
                                accept=".json"
                                onChange={(e) => setRestoreFile(e.target.files?.[0] || null)}
                                className="max-w-xs bg-background"
                            />
                            <Button
                                onClick={handleRestoreClick}
                                disabled={loading || !restoreFile}
                                variant="destructive"
                            >
                                <Upload className="mr-2 h-4 w-4" />
                                {loading ? "Restoring..." : "Restore Backup"}
                            </Button>
                        </div>
                    </div>
                </div>
            </CardContent>

            <AlertDialog open={showRestoreAlert} onOpenChange={setShowRestoreAlert}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action will permanently delete all existing data in your database and replace it with the data from the backup file.
                            <br /><br />
                            <strong>Current data will be lost forever.</strong>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmRestore} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Yes, Restore Database
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
