"use client";

import { IconMap, iconNames } from "@/frontend/constants/icons";
import { cn } from "@/frontend/lib/utils";
import { Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@/frontend/components/ui/input";

interface IconPickerProps {
    value: string;
    onChange: (value: string) => void;
}

export function IconPicker({ value, onChange }: IconPickerProps) {
    const [search, setSearch] = useState("");

    const filteredIcons = iconNames.filter(name =>
        name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Search icons..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-[300px] overflow-y-auto p-1 border rounded-md">
                {filteredIcons.map((name) => {
                    const Icon = IconMap[name];
                    return (
                        <button
                            key={name}
                            type="button"
                            onClick={() => onChange(name)}
                            className={cn(
                                "flex flex-col items-center justify-center p-2 rounded-md transition-all hover:bg-secondary group",
                                value === name ? "bg-primary text-primary-foreground" : "bg-transparent text-muted-foreground"
                            )}
                            title={name}
                        >
                            <Icon className={cn(
                                "w-5 h-5 transition-transform group-hover:scale-110",
                                value === name ? "text-primary-foreground" : "text-foreground"
                            )} />
                            <span className="text-[10px] mt-1 truncate w-full text-center">{name}</span>
                        </button>
                    );
                })}
                {filteredIcons.length === 0 && (
                    <div className="col-span-full py-8 text-center text-sm text-muted-foreground">
                        No icons found.
                    </div>
                )}
            </div>

            {value && IconMap[value] && (
                <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg border">
                    <div className="p-2 bg-background rounded-md">
                        {(() => {
                            const SelectedIcon = IconMap[value];
                            return <SelectedIcon className="w-6 h-6 text-primary" />;
                        })()}
                    </div>
                    <div>
                        <p className="text-xs font-medium text-muted-foreground">Selected Icon</p>
                        <p className="text-sm font-bold capitalize">{value}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
