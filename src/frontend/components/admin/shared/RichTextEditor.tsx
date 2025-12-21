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
                tinymceScriptSrc="https://cdnjs.cloudflare.com/ajax/libs/tinymce/7.6.0/tinymce.min.js"

                licenseKey='gpl'
                onInit={(_evt, editor) => editorRef.current = editor}
                value={content}
                onEditorChange={(newValue) => onChange(newValue)}
                init={{
                    height: 600,
                    menubar: true,
                    directionality: lang === 'ar' ? 'rtl' : 'ltr',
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
