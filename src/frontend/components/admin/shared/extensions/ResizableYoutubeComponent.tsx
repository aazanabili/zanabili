import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import React, { useState } from 'react';
import { ResizableBox, ResizeCallbackData } from 'react-resizable';
import 'react-resizable/css/styles.css';

const ResizeHandle = React.forwardRef<HTMLDivElement, any>((props, ref) => {
    const { handleAxis, ...restProps } = props;
    return (
        <div
            ref={ref}
            className={`react-resizable-handle react-resizable-handle-${handleAxis} !bg-red-500 !w-3 !h-3 !rounded-full !border-2 !border-white !z-50`}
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

export function ResizableYoutubeComponent({ node, updateAttributes, selected }: NodeViewProps) {
    const [width, setWidth] = useState<number>(node.attrs.width || 640);
    const [height, setHeight] = useState<number>(node.attrs.height || 480);
    const [isResizing, setIsResizing] = useState(false);

    const onResize = (event: React.SyntheticEvent, { size }: ResizeCallbackData) => {
        setWidth(size.width);
        setHeight(size.height);
        setIsResizing(true);
    };

    const onResizeStop = (event: React.SyntheticEvent, { size }: ResizeCallbackData) => {
        updateAttributes({ width: size.width, height: size.height });
        setIsResizing(false);
    };

    return (
        <NodeViewWrapper className="inline-block relative leading-none my-4">
            <ResizableBox
                width={width}
                height={height}
                onResize={onResize}
                onResizeStop={onResizeStop}
                lockAspectRatio={true}
                resizeHandles={['se']}
                handle={<ResizeHandle />}
                className={`relative group ${selected ? 'ring-2 ring-red-500' : ''}`}
                style={{
                    position: 'relative' // Ensure relative positioning for handle
                }}
            >
                {/* Overlay to capture mouse events during resize so iframe doesn't steal them */}
                {isResizing && <div className="absolute inset-0 z-40 bg-transparent" />}

                <iframe
                    src={node.attrs.src}
                    width="100%"
                    height="100%"
                    allowFullScreen
                    className="rounded-lg shadow-soft"
                    style={{ pointerEvents: isResizing ? 'none' : 'auto' }}
                />
            </ResizableBox>
        </NodeViewWrapper>
    );
}
