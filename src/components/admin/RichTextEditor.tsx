"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { TextStyle } from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import Color from "@tiptap/extension-color";
import Youtube from "@tiptap/extension-youtube";
import { Button } from "@/components/ui/button";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Bold,
    Italic,
    Strikethrough,
    Code,
    List,
    ListOrdered,
    Quote,
    Link as LinkIcon,
    Image as ImageIcon,
    Youtube as YoutubeIcon,
    Heading1,
    Heading2,
    Smile,
} from "lucide-react";
import { useEffect, useState } from "react";
import { uploadImage } from "@/actions/admin"; // We need to export this or create new one

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    lang: 'en' | 'ar' | 'de';
}

export const FontSize = Extension.create({
    name: 'fontSize',
    addOptions() {
        return {
            types: ['textStyle'],
        };
    },
    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    fontSize: {
                        default: null,
                        parseHTML: (element: HTMLElement) => element.style.fontSize.replace(/['"]+/g, ''),
                        renderHTML: (attributes: Record<string, unknown>) => {
                            if (!attributes.fontSize) {
                                return {};
                            }
                            return {
                                style: `font-size: ${attributes.fontSize}`,
                            };
                        },
                    },
                },
            },
        ];
    },
    addCommands() {
        return {
            setFontSize: (fontSize: string) => ({ chain }: { chain: unknown }) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return (chain as any)()
                    .setMark('textStyle', { fontSize })
                    .run();
            },
            unsetFontSize: () => ({ chain }: { chain: unknown }) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                return (chain as any)()
                    .setMark('textStyle', { fontSize: null })
                    .removeEmptyTextStyle()
                    .run();
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;
    },
});

export function RichTextEditor({ content, onChange, lang }: RichTextEditorProps) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Image,
            Link.configure({
                openOnClick: false,
            }),
            TextStyle,
            FontFamily,
            FontSize,
            Color,
            Youtube.configure({
                controls: false,
            }),
        ],
        content,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: `prose dark:prose-invert max-w-none focus:outline-none min-h-[500px] ${lang === 'ar' ? 'text-right' : 'text-left'}`,
            },
            handleDrop: (view, event, slice, moved) => {
                if (!moved && event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length > 0) {
                    const file = event.dataTransfer.files[0];
                    if (file.type.startsWith('image/')) {
                        event.preventDefault();
                        // Logic to upload
                        const formData = new FormData();
                        formData.append('file', file);

                        // We need a way to upload. I'll call a server action.
                        // Since server actions can be called directly:
                        uploadImage(formData).then((res) => {
                            if (res?.success && res.url) {
                                const { schema } = view.state;
                                const coordinates = view.posAtCoords({ left: event.clientX, top: event.clientY });
                                if (coordinates) {
                                    const node = schema.nodes.image.create({ src: res.url });
                                    const transaction = view.state.tr.insert(coordinates.pos, node);
                                    view.dispatch(transaction);
                                }
                            }
                        });
                        return true; // Handled
                    }
                }
                return false;
            }
        }
    });

    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            editor.commands.setContent(content);
        }
    }, [content, editor]);

    if (!editor) {
        return null;
    }

    const addImage = () => {
        const url = window.prompt("URL");
        if (url) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    };

    const addYoutube = () => {
        const url = window.prompt("YouTube URL");
        if (url) {
            editor.chain().focus().setYoutubeVideo({ src: url }).run();
        }
    };

    const setLink = () => {
        const previousUrl = editor.getAttributes("link").href;
        const url = window.prompt("URL", previousUrl);

        if (url === null) return;
        if (url === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }
        editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    };

    const onEmojiClick = (emojiData: EmojiClickData) => {
        editor.chain().focus().insertContent(emojiData.emoji).run();
    };

    const handleFontSizeChange = (size: string) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (editor.chain().focus() as any).setFontSize(size).run();
    };

    return (
        <div className="border rounded-none border-0 flex flex-col h-full bg-muted/10">
            <div className="border-b bg-background p-2 flex flex-wrap gap-1 items-center sticky top-0 z-10 px-6 shadow-sm">
                <select
                    className="h-8 w-32 border rounded-md text-sm bg-background px-2"
                    onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
                    value={editor.getAttributes('textStyle').fontFamily || ""}
                    title="Font Family"
                >
                    <option value="">Default Font</option>
                    <option value="Inter">Inter</option>
                    <option value="Comic Sans MS">Comic Sans</option>
                    <option value="serif">Serif</option>
                    <option value="monospace">Monospace</option>
                    <option value="cursive">Cursive</option>
                </select>
                <div className="w-px h-6 bg-border mx-1" />
                <select
                    className="h-8 w-20 border rounded-md text-sm bg-background px-2"
                    onChange={(e) => handleFontSizeChange(e.target.value)}
                    value={editor.getAttributes('textStyle').fontSize || ""}
                    title="Font Size"
                >
                    <option value="">Size</option>
                    <option value="12px">12px</option>
                    <option value="14px">14px</option>
                    <option value="16px">16px</option>
                    <option value="18px">18px</option>
                    <option value="20px">20px</option>
                    <option value="24px">24px</option>
                    <option value="30px">30px</option>
                </select>
                <div className="w-px h-6 bg-border mx-1" />
                <input
                    type="color"
                    className="h-8 w-8 cursor-pointer border rounded-md"
                    onInput={(e) => editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()}
                    value={editor.getAttributes('textStyle').color || "#000000"}
                    title="Text Color"
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().unsetColor().run()}
                    title="Reset Color"
                >
                    <div className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-xs">A</div>
                </Button>
                <div className="w-px h-6 bg-border mx-1" />
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }} className={editor.isActive("bold") ? "bg-muted" : ""}><Bold className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }} className={editor.isActive("italic") ? "bg-muted" : ""}><Italic className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleStrike().run(); }} className={editor.isActive("strike") ? "bg-muted" : ""}><Strikethrough className="w-4 h-4" /></Button>
                <div className="w-px h-6 bg-border mx-1" />
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 1 }).run(); }} className={editor.isActive('heading', { level: 1 }) ? 'bg-muted' : ''}><Heading1 className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleHeading({ level: 2 }).run(); }} className={editor.isActive('heading', { level: 2 }) ? 'bg-muted' : ''}><Heading2 className="w-4 h-4" /></Button>
                <div className="w-px h-6 bg-border mx-1" />
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBulletList().run(); }} className={editor.isActive("bulletList") ? "bg-muted" : ""}><List className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleOrderedList().run(); }} className={editor.isActive("orderedList") ? "bg-muted" : ""}><ListOrdered className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); editor.chain().focus().toggleBlockquote().run(); }} className={editor.isActive("blockquote") ? "bg-muted" : ""}><Quote className="w-4 h-4" /></Button>
                <div className="w-px h-6 bg-border mx-1" />
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); setLink(); }} className={editor.isActive('link') ? 'bg-muted' : ''}><LinkIcon className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); addImage(); }}><ImageIcon className="w-4 h-4" /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={(e) => { e.preventDefault(); addYoutube(); }}><YoutubeIcon className="w-4 h-4" /></Button>
                <div className="w-px h-6 bg-border mx-1" />
                <Popover>
                    <PopoverTrigger asChild>
                        <Button type="button" variant="ghost" size="sm" onClick={(e) => e.preventDefault()}><Smile className="w-4 h-4" /></Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <EmojiPicker onEmojiClick={onEmojiClick} />
                    </PopoverContent>
                </Popover>
            </div>

            <div className="flex-1 overflow-y-auto p-8 flex justify-center" onClick={() => editor.chain().focus().run()}>
                <EditorContent editor={editor} className="w-full min-h-[800px] bg-background shadow-lg p-12 rounded-lg prose-lg max-w-none border cursor-text" />
            </div>
        </div>
    );
}
