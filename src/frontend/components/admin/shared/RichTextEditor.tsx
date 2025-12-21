"use client";

import { useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { uploadImage } from "@/backend/actions/ai";
import { useTheme } from "next-themes";

interface RichTextEditorProps {
    content: string;
    onChange: (content: string) => void;
    lang: 'en' | 'ar' | 'de';
}

export function RichTextEditor({ content, onChange, lang }: RichTextEditorProps) {
    const editorRef = useRef<any>(null);
    const { theme } = useTheme();

    const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    const handleImageUpload = (blobInfo: any, progress: (percent: number) => void): Promise<string> => {
        return new Promise((resolve, reject) => {
            const formData = new FormData();
            formData.append('file', blobInfo.blob(), blobInfo.filename());

            uploadImage(formData)
                .then((res) => {
                    if (res?.success && res.url) {
                        resolve(res.url);
                    } else {
                        reject('Image upload failed');
                    }
                })
                .catch((err) => {
                    reject('Image upload failed: ' + err);
                });
        });
    };

    return (
        <div className={`rounded-md border overflow-hidden ${lang === 'ar' ? 'rtl' : 'ltr'}`}>
            <Editor
                // apiKey="no-api-key" // Using open source/self-hosted logic if possible, or warning mode
                tinymceScriptSrc="/tinymce/tinymce.min.js" // We might need to copy files or just let it load from cloud if easy. 
                // Actually, npm install tinymce doesn't auto-expose to public. 
                // Easiest "zero-config" for Next.js usually involves `tinymceScriptSrc` pointing to a public file OR using the cloud key.
                // Since I cannot setup public static file copying easily without editing next.config or build scripts, 
                // I will try to use the CDN version by NOT setting `tinymceScriptSrc` but letting the wrapper default to Cloud (which might show a warning).
                // Or better: use the `license_key: 'gpl'` with the script loaded from node_modules if we can map it.
                // Let's try standard Cloud loading first as it's most robust, but it might show "API Key Required" banner.
                // Alternative: Use a public CDN URL for the script src.
                tinymceScriptSrc="https://cdnjs.cloudflare.com/ajax/libs/tinymce/7.6.0/tinymce.min.js"

                onInit={(_evt, editor) => editorRef.current = editor}
                value={content}
                onEditorChange={(newValue) => onChange(newValue)}
                init={{
                    height: 600,
                    menubar: true,
                    directionality: lang === 'ar' ? 'rtl' : 'ltr',
                    license_key: 'gpl',
                    skin: isDark ? "oxide-dark" : "oxide",
                    content_css: isDark ? "dark" : "default",
                    plugins: [
                        'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                        'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                        'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount',
                        'emoticons', 'autoresize'
                    ],
                    toolbar: 'undo redo | blocks | ' +
                        'bold italic forecolor backcolor | alignleft aligncenter ' +
                        'alignright alignjustify | bullist numlist outdent indent | ' +
                        'removeformat | emoticons image media | help',
                    content_style: 'body { font-family:Inter,Helvetica,Arial,sans-serif; font-size:16px }',
                    images_upload_handler: handleImageUpload,
                    automatic_uploads: true,
                    file_picker_types: 'image media',
                    resize: true, // Allow resizing editor
                    image_dimensions: true, // Allow image resizing
                    image_class_list: [
                        { title: 'None', value: '' },
                        { title: 'Responsive', value: 'img-fluid' }
                    ]
                }}
            />
        </div>
    );
}
