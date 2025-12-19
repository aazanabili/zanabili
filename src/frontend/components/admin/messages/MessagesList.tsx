"use client";

import { Button } from "@/frontend/components/ui/button";
import { Input } from "@/frontend/components/ui/input";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, MailOpen, Search, Trash2, ChevronDown, ChevronUp } from "lucide-react";

interface Message {
    _id: string;
    name: string;
    email: string;
    message: string;
    date: string;
    isRead: boolean;
}

interface MessagesListProps {
    messages: Message[];
    onToggleRead: (id: string, currentStatus: boolean) => void;
    onDelete: (id: string) => void;
}

export function MessagesList({ messages, onToggleRead, onDelete }: MessagesListProps) {
    const router = useRouter();
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

    const toggleExpansion = (id: string) => {
        const newExpanded = new Set(expandedIds);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedIds(newExpanded);
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setDeletingId(id);
        await onDelete(id);
        setDeletingId(null);
    };

    const handleToggleRead = async (e: React.MouseEvent, id: string, currentStatus: boolean) => {
        e.stopPropagation();
        setTogglingId(id);
        await onToggleRead(id, currentStatus);
        setTogglingId(null);
    };

    const filteredMessages = messages.filter((msg) =>
        msg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.message.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search messages by name, email, or content..."
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {filteredMessages.length === 0 ? (
                <div className="p-8 text-center text-neutral-500">No messages found.</div>
            ) : (
                <div className="grid gap-4">
                    {filteredMessages.map((msg) => {
                        const isExpanded = expandedIds.has(msg._id);
                        return (
                            <div
                                key={msg._id}
                                onClick={() => toggleExpansion(msg._id)}
                                className={`border rounded-lg transition-all cursor-pointer hover:shadow-md ${!msg.isRead
                                    ? "bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800"
                                    : "bg-card/50 border-border"
                                    }`}
                            >
                                <div className="p-4 flex justify-between items-center">
                                    <div className="flex items-center gap-4 flex-1">
                                        {/* Status Indicator */}
                                        <div
                                            onClick={(e) => handleToggleRead(e, msg._id, msg.isRead)}
                                            className={`p-2 rounded-full transition-colors ${!msg.isRead
                                                ? "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400 hover:bg-blue-200"
                                                : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700"
                                                }`}
                                            title={msg.isRead ? "Mark as Unread" : "Mark as Read"}
                                        >
                                            {togglingId === msg._id ? (
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                            ) : msg.isRead ? (
                                                <MailOpen className="h-4 w-4" />
                                            ) : (
                                                <Mail className="h-4 w-4 fill-current" />
                                            )}
                                        </div>

                                        {/* Header Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className={`text-base ${!msg.isRead ? "font-bold text-foreground" : "font-medium text-muted-foreground"}`}>
                                                    {msg.name}
                                                </h3>
                                                {!msg.isRead && (
                                                    <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm">
                                                        New
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground truncate max-w-[300px] md:max-w-md">
                                                {msg.email}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right Side Actions/Info */}
                                    <div className="flex items-center gap-4">
                                        <span className={`text-xs ${!msg.isRead ? "font-medium text-blue-600 dark:text-blue-400" : "text-muted-foreground"}`}>
                                            {format(new Date(msg.date), "MMM d, p")}
                                        </span>
                                        {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                                    </div>
                                </div>

                                {/* Expanded Content */}
                                {isExpanded && (
                                    <div className="px-4 pb-4 pt-0 border-t border-dashed border-border/50 mt-2">
                                        <div className="pt-4 space-y-4">
                                            <div>
                                                <h4 className="text-sm font-semibold text-muted-foreground mb-1">Message</h4>
                                                <p className="text-sm whitespace-pre-wrap bg-background/50 p-3 rounded-md border">
                                                    {msg.message}
                                                </p>
                                            </div>

                                            <div className="flex justify-between items-center bg-muted/20 p-2 rounded-md">
                                                <div className="text-xs text-muted-foreground">
                                                    From: <span className="font-mono select-all ml-1">{msg.email}</span>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        disabled={togglingId === msg._id}
                                                        onClick={(e) => handleToggleRead(e, msg._id, msg.isRead)}
                                                        className="h-8"
                                                    >
                                                        {msg.isRead ? (
                                                            <>
                                                                <Mail className="h-3.5 w-3.5 mr-2" />
                                                                Mark as Unread
                                                            </>
                                                        ) : (
                                                            <>
                                                                <MailOpen className="h-3.5 w-3.5 mr-2" />
                                                                Mark as Read
                                                            </>
                                                        )}
                                                    </Button>
                                                    <Button
                                                        variant="destructive"
                                                        size="sm"
                                                        disabled={deletingId === msg._id}
                                                        onClick={(e) => handleDelete(e, msg._id)}
                                                        className="h-8"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                                                        Delete
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
