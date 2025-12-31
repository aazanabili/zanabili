"use client";

import { useEditor, EditorContent, ReactNodeViewRenderer } from '@tiptap/react';
import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import {
    Bold, Italic, Underline as UnderlineIcon, Strikethrough,
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    List, ListOrdered, Link as LinkIcon, Image as ImageIcon,
    Youtube as YoutubeIcon, Smile, Undo, Redo,
    Heading1, Heading2, Quote, Code, Highlighter, Trash2,
    Type, Check, X
} from 'lucide-react';
import { Button } from "@/frontend/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/frontend/components/ui/popover";
import { Input } from "@/frontend/components/ui/input";
import { Label } from "@/frontend/components/ui/label";
import { uploadImage } from "@/backend/actions/ai";
import { useState, useCallback, useRef, useEffect } from 'react';
import { useTheme } from "next-themes";

import { Table } from '@tiptap/extension-table';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableRow } from '@tiptap/extension-table-row';
import { Table as TableIcon, Columns, Rows, Combine, Split, Minus, Plus } from 'lucide-react';

// Custom Extensions
import { FontSize } from './extensions/simple-font-size';
import { ResizableImageComponent } from './extensions/ResizableImageComponent';
import { ResizableYoutubeComponent } from './extensions/ResizableYoutubeComponent';

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    lang: 'en' | 'ar' | 'de';
}

const MenuBar = ({ editor, onImageUpload }: { editor: Editor | null, onImageUpload: () => void }) => {
    if (!editor) return null;

    // Link Input State
    const [linkUrl, setLinkUrl] = useState('');
    const [isLinkOpen, setIsLinkOpen] = useState(false);

    // YouTube Input State
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [isYoutubeOpen, setIsYoutubeOpen] = useState(false);

    const setLink = () => {
        if (linkUrl === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
        } else {
            editor.chain().focus().extendMarkRange('link').setLink({ href: linkUrl }).run();
        }
        setIsLinkOpen(false);
        setLinkUrl('');
    };

    const setYoutube = () => {
        if (youtubeUrl) {
            editor.chain().focus().setYoutubeVideo({ src: youtubeUrl }).run();
        }
        setIsYoutubeOpen(false);
        setYoutubeUrl('');
    };

    const ToggleButton = ({ isActive, onClick, icon: Icon }: { isActive: boolean, onClick: () => void, icon: any }) => (
        <Button
            variant={isActive ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={onClick}
            type="button" // Prevent form submission
        >
            <Icon className="h-4 w-4" />
        </Button>
    );

    const Separator = () => <div className="w-[1px] h-6 bg-border mx-1" />;

    // Table Menu Config
    const TableMenu = () => (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant={editor.isActive('table') ? "secondary" : "ghost"} size="icon" className="h-8 w-8" type="button" title="Table Operations">
                    <TableIcon className="h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2" align="start">
                <div className="grid grid-cols-2 gap-1 min-w-[200px]">
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
                        <TableIcon className="h-3 w-3" /> Insert Table
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => editor.chain().focus().deleteTable().run()} disabled={!editor.can().deleteTable()}>
                        <Trash2 className="h-3 w-3" /> Delete Table
                    </Button>

                    <div className="col-span-2 h-[1px] bg-border my-1" />

                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().addColumnBefore().run()} disabled={!editor.can().addColumnBefore()}>
                        <Columns className="h-3 w-3" /> Add Col Before
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().addColumnAfter().run()} disabled={!editor.can().addColumnAfter()}>
                        <Columns className="h-3 w-3" /> Add Col After
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => editor.chain().focus().deleteColumn().run()} disabled={!editor.can().deleteColumn()}>
                        <Minus className="h-3 w-3" /> Del Column
                    </Button>

                    <div className="col-span-2 h-[1px] bg-border my-1" />

                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().addRowBefore().run()} disabled={!editor.can().addRowBefore()}>
                        <Rows className="h-3 w-3" /> Add Row Before
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().addRowAfter().run()} disabled={!editor.can().addRowAfter()}>
                        <Rows className="h-3 w-3" /> Add Row After
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => editor.chain().focus().deleteRow().run()} disabled={!editor.can().deleteRow()}>
                        <Minus className="h-3 w-3" /> Del Row
                    </Button>

                    <div className="col-span-2 h-[1px] bg-border my-1" />

                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().mergeCells().run()} disabled={!editor.can().mergeCells()}>
                        <Combine className="h-3 w-3" /> Merge Cells
                    </Button>
                    <Button variant="ghost" size="sm" className="justify-start gap-2 text-xs" onClick={() => editor.chain().focus().splitCell().run()} disabled={!editor.can().splitCell()}>
                        <Split className="h-3 w-3" /> Split Cell
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );

    return (
        <div className="border-b bg-muted/40 p-2 flex flex-wrap gap-1 items-center sticky top-0 z-10 transition-all">
            {/* History */}
            <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} type="button">
                    <Undo className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} type="button">
                    <Redo className="h-4 w-4" />
                </Button>
            </div>
            <Separator />

            {/* Table */}
            <div className="flex items-center gap-0.5">
                <TableMenu />
            </div>
            <Separator />

            {/* Font Size & Style */}
            <div className="flex items-center gap-0.5">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 px-2 gap-1" type="button">
                            <Type className="h-4 w-4" />
                            <span className="text-xs">{editor.getAttributes('textStyle').fontSize || 'Auto'}</span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-20 p-1">
                        <div className="flex flex-col gap-0.5">
                            {['12', '14', '16', '18', '20', '24', '30', '36'].map(size => (
                                <button
                                    key={size}
                                    className="text-xs hover:bg-accent hover:text-accent-foreground p-1 rounded text-left"
                                    onClick={() => editor.chain().focus().setFontSize(size).run()}
                                    type="button"
                                >
                                    {size}px
                                </button>
                            ))}
                            <button
                                className="text-xs hover:bg-destructive hover:text-destructive-foreground p-1 rounded text-left border-t mt-1"
                                onClick={() => editor.chain().focus().unsetFontSize().run()}
                                type="button"
                            >
                                Reset
                            </button>
                        </div>
                    </PopoverContent>
                </Popover>

                <ToggleButton isActive={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} icon={Bold} />
                <ToggleButton isActive={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} icon={Italic} />
                <ToggleButton isActive={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} icon={UnderlineIcon} />
                <ToggleButton isActive={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()} icon={Strikethrough} />
                <ToggleButton isActive={editor.isActive('highlight')} onClick={() => editor.chain().focus().toggleHighlight().run()} icon={Highlighter} />

                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" type="button">
                            <div className="w-4 h-4 rounded-sm border" style={{ backgroundColor: editor.getAttributes('textStyle')?.color || 'currentColor' }} />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-2">
                        <div className="flex gap-1">
                            {['#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'].map(color => (
                                <button
                                    key={color}
                                    className="w-6 h-6 rounded-full border shadow-sm hover:scale-110 transition-transform"
                                    style={{ backgroundColor: color }}
                                    onClick={() => editor.chain().focus().setColor(color).run()}
                                    type="button"
                                />
                            ))}
                            <button className="w-6 h-6 rounded-full border flex items-center justify-center text-xs" onClick={() => editor.chain().focus().unsetColor().run()} type="button">
                                <Trash2 className="h-3 w-3" />
                            </button>
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            <Separator />

            {/* Headings */}
            <div className="flex items-center gap-0.5">
                <ToggleButton isActive={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} icon={Heading1} />
                <ToggleButton isActive={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} icon={Heading2} />
            </div>
            <Separator />

            {/* Alignment */}
            <div className="flex items-center gap-0.5">
                <ToggleButton isActive={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()} icon={AlignLeft} />
                <ToggleButton isActive={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()} icon={AlignCenter} />
                <ToggleButton isActive={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()} icon={AlignRight} />
                <ToggleButton isActive={editor.isActive({ textAlign: 'justify' })} onClick={() => editor.chain().focus().setTextAlign('justify').run()} icon={AlignJustify} />
            </div>
            <Separator />

            {/* Lists */}
            <div className="flex items-center gap-0.5">
                <ToggleButton isActive={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} icon={List} />
                <ToggleButton isActive={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} icon={ListOrdered} />
                <ToggleButton isActive={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} icon={Quote} />
            </div>
            <Separator />

            {/* Media */}
            <div className="flex items-center gap-0.5">
                {/* Link Popover */}
                <Popover open={isLinkOpen} onOpenChange={(open) => {
                    setIsLinkOpen(open);
                    if (open) {
                        setLinkUrl(editor.getAttributes('link').href || '');
                    }
                }}>
                    <PopoverTrigger asChild>
                        <Button variant={editor.isActive('link') ? "secondary" : "ghost"} size="icon" className="h-8 w-8" type="button">
                            <LinkIcon className="h-4 w-4" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-3">
                        <div className="flex flex-col gap-2">
                            <Label>Link URL</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={linkUrl}
                                    onChange={(e) => setLinkUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    onKeyDown={(e) => e.key === 'Enter' && setLink()}
                                />
                                <Button size="icon" onClick={setLink} type="button">
                                    <Check className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onImageUpload} type="button">
                    <ImageIcon className="h-4 w-4" />
                </Button>

                {/* YouTube Popover */}
                <Popover open={isYoutubeOpen} onOpenChange={setIsYoutubeOpen}>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" type="button">
                            <YoutubeIcon className="h-4 w-4" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-3">
                        <div className="flex flex-col gap-2">
                            <Label>YouTube URL</Label>
                            <div className="flex gap-2">
                                <Input
                                    value={youtubeUrl}
                                    onChange={(e) => setYoutubeUrl(e.target.value)}
                                    placeholder="https://youtube.com/watch?v=..."
                                    onKeyDown={(e) => e.key === 'Enter' && setYoutube()}
                                />
                                <Button size="icon" onClick={setYoutube} type="button">
                                    <Check className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                {/* Emoji */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" type="button">
                            <Smile className="h-4 w-4" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 border-none">
                        <EmojiPicker
                            onEmojiClick={(emojiData) => editor.chain().focus().insertContent(emojiData.emoji).run()}
                            lazyLoadEmojis={true}
                            skinTonesDisabled
                        />
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    );
};

export function RichTextEditor({ content, onChange, lang }: RichTextEditorProps) {
    const { theme } = useTheme();

    const handleFileUpload = async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await uploadImage(formData);
            if (res?.success && res.url) {
                editor?.chain().focus().setImage({ src: res.url }).run();
            } else {
                alert('Image upload failed');
            }
        } catch (error) {
            console.error('Upload failed', error);
            alert('Upload failed');
        }
    };

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
            }),
            Image.configure({
                inline: true,
                allowBase64: true,
            }).extend({
                addNodeView() {
                    return ReactNodeViewRenderer(ResizableImageComponent);
                },
            }),
            Youtube.configure({
                controls: false,
                nocookie: true,
                width: 640,
                height: 480,
            }).extend({
                addNodeView() {
                    return ReactNodeViewRenderer(ResizableYoutubeComponent);
                },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-primary underline cursor-pointer',
                },
            }),
            Table.configure({
                resizable: true,
                lastColumnResizable: false,
            }),
            TableRow,
            TableHeader,
            TableCell,
            Underline,
            TextAlign.configure({
                types: ['heading', 'paragraph', 'image', 'youtube'], // Enable align for media too
            }),
            TextStyle,
            FontSize,
            Color,
            Highlight,
            Placeholder.configure({
                placeholder: 'Start writing...',
            }),
        ],
        content,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: `prose dark:prose-invert max-w-none focus:outline-none min-h-[300px] p-4 ${lang === 'ar' ? 'text-right' : 'text-left'}`,
            },
            handleDrop: (view, event, slice, moved) => {
                if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length > 0) {
                    const file = event.dataTransfer.files[0];
                    if (file.type.startsWith('image/')) {
                        event.preventDefault();
                        handleFileUpload(file);
                        return true; // Handled
                    }
                }
                return false;
            },
            handlePaste: (view, event, slice) => {
                if (event.clipboardData && event.clipboardData.files && event.clipboardData.files.length > 0) {
                    const file = event.clipboardData.files[0];
                    if (file.type.startsWith('image/')) {
                        event.preventDefault();
                        handleFileUpload(file);
                        return true; // Handled
                    }
                }
                return false;
            }
        },
        immediatelyRender: false,
    });

    // Update editor content when the prop changes externally
    useEffect(() => {
        if (!editor) return;

        const currentHTML = editor.getHTML();
        // Normalize: Tiptap often returns <p></p> for empty state
        const isActuallyDifferent = content !== currentHTML &&
            !((content === "" || content === "<p></p>") &&
                (currentHTML === "" || currentHTML === "<p></p>"));

        if (isActuallyDifferent) {
            // Defer the update to avoid "flushSync was called from inside a lifecycle method" error
            queueMicrotask(() => {
                editor.commands.setContent(content, { emitUpdate: false });
            });
        }
    }, [content, editor]);

    const handleImageUpload = useCallback(() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async () => {
            if (input.files?.length) {
                const file = input.files[0];
                handleFileUpload(file);
            }
        };
        input.click();
    }, [editor]); // editor dep is fine here as it triggers external click, but file upload logic is separate now

    return (
        <div className="rounded-md border bg-background overflow-hidden flex flex-col w-full">
            <MenuBar
                editor={editor}
                onImageUpload={handleImageUpload}
            />
            <div className={`flex-1 overflow-y-auto cursor-text ${lang === 'ar' ? 'rtl' : 'ltr'}`}>
                <EditorContent editor={editor} />
            </div>
        </div>
    );
}
