import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import React, { useRef, useState, useEffect } from 'react';
import { ResizableBox, ResizeCallbackData } from 'react-resizable';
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

export function ResizableImageComponent({ node, updateAttributes, selected, extension }: NodeViewProps) {
    const [width, setWidth] = useState<number | string>(node.attrs.width || '100%');
    const [height, setHeight] = useState<number | string>(node.attrs.height || 'auto');

    // Convert 100% to actual pixels if needed for initial state, or just use string
    // react-resizable needs numbers for 'width' property, but we can manage wrapper separately.
    // Simplifying: We will only resize 'width' mostly, keeping aspect ratio? 
    // Standard react-resizable usage:

    const onResize = (event: React.SyntheticEvent, { size }: ResizeCallbackData) => {
        setWidth(size.width);
        setHeight(size.height);
    };

    const onResizeStop = (event: React.SyntheticEvent, { size }: ResizeCallbackData) => {
        updateAttributes({ width: size.width, height: size.height });
    };

    return (
        <NodeViewWrapper className="inline-block relative leading-none my-4">
            <ResizableBox
                width={typeof width === 'string' ? 300 : width} // fallback for %
                height={typeof height === 'string' ? 200 : height}
                onResize={onResize}
                onResizeStop={onResizeStop}
                lockAspectRatio={true}
                resizeHandles={['se']}
                handle={<ResizeHandle />}
                className={`relative group ${selected ? 'ring-2 ring-primary' : ''}`}
                style={{
                    display: 'inline-block',
                    // If it's 100%, we might have issues with ResizableBox getting exact numbers.
                    // For simplicity, we default to a number if it's set, else auto?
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
                        borderRadius: '0.5rem'
                    }}
                />
            </ResizableBox>
        </NodeViewWrapper>
    );
}
