"use client";

import { useEditor, EditorContent } from '@tiptap/react';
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
    Heading1, Heading2, Quote, Code, Highlighter, Trash2
} from 'lucide-react';
import { Button } from "@/frontend/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/frontend/components/ui/popover";
import { uploadImage } from "@/backend/actions/ai";
import { useState, useCallback } from 'react';
import { useTheme } from "next-themes";

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    lang: 'en' | 'ar' | 'de';
}

const MenuBar = ({ editor, onImageUpload, onYoutubeEmbed }: { editor: Editor | null, onImageUpload: () => void, onYoutubeEmbed: () => void }) => {
    if (!editor) return null;

    const addLink = () => {
        const previousUrl = editor.getAttributes('link').href;
        const url = window.prompt('URL', previousUrl);
        if (url === null) return;
        if (url === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    };

    const ToggleButton = ({ isActive, onClick, icon: Icon }: { isActive: boolean, onClick: () => void, icon: any }) => (
        <Button
            variant={isActive ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={onClick}
        >
            <Icon className="h-4 w-4" />
        </Button>
    );

    const Separator = () => <div className="w-[1px] h-6 bg-border mx-1" />;

    return (
        <div className="border-b bg-muted/40 p-2 flex flex-wrap gap-1 items-center sticky top-0 z-10">
            {/* History */}
            <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>
                    <Undo className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>
                    <Redo className="h-4 w-4" />
                </Button>
            </div>
            <Separator />

            {/* Text Style */}
            <div className="flex items-center gap-0.5">
                <ToggleButton isActive={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} icon={Bold} />
                <ToggleButton isActive={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} icon={Italic} />
                <ToggleButton isActive={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()} icon={UnderlineIcon} />
                <ToggleButton isActive={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()} icon={Strikethrough} />
                <ToggleButton isActive={editor.isActive('highlight')} onClick={() => editor.chain().focus().toggleHighlight().run()} icon={Highlighter} />

                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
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
                                />
                            ))}
                            <button className="w-6 h-6 rounded-full border flex items-center justify-center text-xs" onClick={() => editor.chain().focus().unsetColor().run()}>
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
                <Button variant={editor.isActive('link') ? "secondary" : "ghost"} size="icon" className="h-8 w-8" onClick={addLink}>
                    <LinkIcon className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onImageUpload}>
                    <ImageIcon className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onYoutubeEmbed}>
                    <YoutubeIcon className="h-4 w-4" />
                </Button>

                {/* Emoji */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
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

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                heading: { levels: [1, 2, 3] },
            }),
            Image.configure({
                inline: true,
                allowBase64: true,
                HTMLAttributes: {
                    class: 'rounded-lg max-w-full h-auto border border-neutral-200 dark:border-neutral-800 my-4',
                },
            }),
            Youtube.configure({
                controls: false,
                nocookie: true,
                width: 640,
                height: 480,
                HTMLAttributes: {
                    class: 'rounded-lg overflow-hidden aspect-video w-full my-4 shadow-sm',
                },
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-primary underline cursor-pointer',
                },
            }),
            Underline,
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            TextStyle,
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
        },
        immediatelyRender: false,
    });

    const handleImageUpload = useCallback(() => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = async () => {
            if (input.files?.length) {
                const file = input.files[0];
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
            }
        };
        input.click();
    }, [editor]);

    const handleYoutubeEmbed = useCallback(() => {
        const url = window.prompt('Enter YouTube URL');
        if (url) {
            editor?.chain().focus().setYoutubeVideo({ src: url }).run();
        }
    }, [editor]);

    return (
        <div className="rounded-md border bg-background overflow-hidden flex flex-col w-full">
            <MenuBar
                editor={editor}
                onImageUpload={handleImageUpload}
                onYoutubeEmbed={handleYoutubeEmbed}
            />
            <div className={`flex-1 overflow-y-auto cursor-text ${lang === 'ar' ? 'rtl' : 'ltr'}`}>
                <EditorContent editor={editor} />
            </div>
        </div>
    );
}
