"use client";

import { useEffect, useRef, useState } from "react";
import { Image as KonvaImage } from "react-konva";
import Konva from "konva";

export default function ImageNode({
  src,
  x,
  y,
  width,
  height,
  rotation,
  opacity,
  grayscale,
  draggable,
  onClick,
  onDragEnd,
  onTransformEnd,
  nodeRef,
}: {
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  grayscale: boolean;
  draggable: boolean;
  onClick: () => void;
  onDragEnd: (x: number, y: number) => void;
  onTransformEnd: (attrs: { x: number; y: number; width: number; height: number; rotation: number }) => void;
  nodeRef: (node: unknown) => void;
}) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const imgNodeRef = useRef<Konva.Image>(null);

  useEffect(() => {
    const image = new window.Image();
    image.src = src;
    image.onload = () => setImg(image);
  }, [src]);

  useEffect(() => {
    imgNodeRef.current?.cache();
    imgNodeRef.current?.getLayer()?.batchDraw();
  }, [img, grayscale]);

  if (!img) return null;

  return (
    <KonvaImage
      ref={(node) => {
        imgNodeRef.current = node;
        nodeRef(node);
      }}
      image={img}
      x={x}
      y={y}
      width={width}
      height={height}
      rotation={rotation}
      opacity={opacity}
      draggable={draggable}
      filters={grayscale ? [Konva.Filters.Grayscale] : []}
      onClick={onClick}
      onTap={onClick}
      onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
      onTransformEnd={(e) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);
        onTransformEnd({
          x: node.x(),
          y: node.y(),
          width: Math.max(10, node.width() * scaleX),
          height: Math.max(10, node.height() * scaleY),
          rotation: node.rotation(),
        });
      }}
    />
  );
}
