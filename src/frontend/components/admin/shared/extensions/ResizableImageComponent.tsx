import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import React, { useState } from 'react';
import { ResizableBox, ResizeCallbackData } from 'react-resizable';
import { Trash2 } from 'lucide-react';
import { deleteImage } from '@/backend/actions/media';
import 'react-resizable/css/styles.css';

// Ensure styles are loaded or present
const ResizeHandle = React.forwardRef<HTMLDivElement, any>((props, ref) => {
    const { handleAxis, ...restProps } = props;
    return (
        <div
            ref={ref}
            className={`react-resizable-handle react-resizable-handle-${handleAxis} !bg-blue-500 !w-3 !h-3 !rounded-full !border-2 !border-white !z-50`}
            style={{
                position: 'absolute',
                right: handleAxis === 'e' || handleAxis === 'se' ? '-6px' : undefined,
                bottom: handleAxis === 's' || handleAxis === 'se' ? '-6px' : undefined,
                cursor: 'se-resize'
            }}
            {...restProps}
        />
    );
});
ResizeHandle.displayName = 'ResizeHandle';

export function ResizableImageComponent({ node, updateAttributes, deleteNode, selected, extension }: NodeViewProps) {
    const [width, setWidth] = useState<number | string>(node.attrs.width || '100%');
    const [height, setHeight] = useState<number | string>(node.attrs.height || 'auto');
    const [isDeleting, setIsDeleting] = useState(false);

    const onResize = (event: React.SyntheticEvent, { size }: ResizeCallbackData) => {
        setWidth(size.width);
        setHeight(size.height);
    };

    const onResizeStop = (event: React.SyntheticEvent, { size }: ResizeCallbackData) => {
        updateAttributes({ width: size.width, height: size.height });
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this image? This cannot be undone.")) return;

        setIsDeleting(true);
        const src = node.attrs.src;
        if (src) {
            await deleteImage(src);
        }
        deleteNode();
    };

    return (
        <NodeViewWrapper className="inline-block relative leading-none my-4 group">
            <ResizableBox
                width={typeof width === 'string' ? 300 : width} // fallback for %
                height={typeof height === 'string' ? 200 : height}
                onResize={onResize}
                onResizeStop={onResizeStop}
                lockAspectRatio={true}
                resizeHandles={['se']}
                handle={<ResizeHandle />}
                className={`relative ${selected ? 'ring-2 ring-primary' : ''}`}
                style={{
                    display: 'inline-block',
                }}
            >
                <img
                    src={node.attrs.src}
                    alt={node.attrs.alt}
                    style={{
                        width: '100%',
                        height: '100%',
                        display: 'block',
                        objectFit: 'cover',
                        borderRadius: '0.5rem',
                        opacity: isDeleting ? 0.5 : 1
                    }}
                />
                {/* Delete Button - Visible on Group Hover or Selected */}
                <button
                    onClick={handleDelete}
                    className={`absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity ${selected ? 'opacity-100' : ''}`}
                    title="Delete Image"
                    type="button"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </ResizableBox>
        </NodeViewWrapper>
    );
}
