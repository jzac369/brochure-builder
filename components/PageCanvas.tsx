"use client";

import { useRef, useEffect } from "react";
import { Stage, Layer, Rect, Circle, Text, Transformer, Line } from "react-konva";
import Konva from "konva";
import { Page, CanvasElement } from "@/lib/types";
import { useEditor } from "@/lib/store";
import ImageNode from "./ImageNode";

export default function PageCanvas({
  page,
  width,
  height,
  stageRef,
}: {
  page: Page;
  width: number;
  height: number;
  stageRef?: (el: HTMLDivElement | null) => void;
}) {
  const { selectedElementId, selectElement, updateElement } = useEditor();
  const trRef = useRef<Konva.Transformer>(null);
  const nodeRefs = useRef<Record<string, Konva.Node>>({});
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stageRef) stageRef(containerRef.current);
  }, [stageRef]);

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const node = selectedElementId ? nodeRefs.current[selectedElementId] : null;
    if (node) {
      tr.nodes([node]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
    }
  }, [selectedElementId, page.elements]);

  const setNodeRef = (id: string) => (node: unknown) => {
    if (node) nodeRefs.current[id] = node as Konva.Node;
  };

  const commonHandlers = (el: CanvasElement) => ({
    onClick: () => selectElement(el.id),
    onDragEnd: (x: number, y: number) => updateElement(el.id, { x, y }),
    onTransformEnd: (attrs: { x: number; y: number; width: number; height: number; rotation: number }) =>
      updateElement(el.id, attrs),
  });

  return (
    <div ref={containerRef} data-page-id={page.id} style={{ width, height, background: page.background, position: "relative" }}>
      <Stage
        width={width}
        height={height}
        onMouseDown={(e) => {
          if (e.target === e.target.getStage()) selectElement(null);
        }}
      >
        <Layer>
          <Rect x={0} y={0} width={width} height={height} fill={page.background} />
          {page.elements.map((el) => {
            const handlers = commonHandlers(el);
            if (el.type === "text") {
              return (
                <Text
                  key={el.id}
                  ref={setNodeRef(el.id) as never}
                  x={el.x}
                  y={el.y}
                  width={el.width}
                  text={el.text}
                  fontSize={el.fontSize}
                  fontFamily={el.fontFamily}
                  fill={el.color}
                  align={el.align}
                  fontStyle={el.bold ? "bold" : "normal"}
                  rotation={el.rotation}
                  draggable
                  onClick={handlers.onClick}
                  onTap={handlers.onClick}
                  onDragEnd={(e) => handlers.onDragEnd(e.target.x(), e.target.y())}
                  onTransformEnd={(e) => {
                    const node = e.target;
                    const scaleX = node.scaleX();
                    node.scaleX(1);
                    node.scaleY(1);
                    handlers.onTransformEnd({
                      x: node.x(),
                      y: node.y(),
                      width: Math.max(20, node.width() * scaleX),
                      height: el.height,
                      rotation: node.rotation(),
                    });
                  }}
                />
              );
            }
            if (el.type === "image") {
              return (
                <ImageNode
                  key={el.id}
                  nodeRef={setNodeRef(el.id)}
                  src={el.src}
                  x={el.x}
                  y={el.y}
                  width={el.width}
                  height={el.height}
                  rotation={el.rotation}
                  draggable
                  onClick={handlers.onClick}
                  onDragEnd={handlers.onDragEnd}
                  onTransformEnd={handlers.onTransformEnd}
                />
              );
            }
            if (el.type === "shape") {
              const shapeHandlers = {
                draggable: true,
                rotation: el.rotation,
                onClick: handlers.onClick,
                onTap: handlers.onClick,
                onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => handlers.onDragEnd(e.target.x(), e.target.y()),
                onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
                  const node = e.target;
                  const scaleX = node.scaleX();
                  const scaleY = node.scaleY();
                  node.scaleX(1);
                  node.scaleY(1);
                  handlers.onTransformEnd({
                    x: node.x(),
                    y: node.y(),
                    width: Math.max(4, node.width() * scaleX),
                    height: Math.max(4, node.height() * scaleY),
                    rotation: node.rotation(),
                  });
                },
              };
              if (el.shape === "circle") {
                return (
                  <Circle
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x + el.width / 2}
                    y={el.y + el.height / 2}
                    radius={el.width / 2}
                    fill={el.fill}
                    stroke={el.stroke}
                    {...shapeHandlers}
                  />
                );
              }
              if (el.shape === "line") {
                return (
                  <Line
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x}
                    y={el.y}
                    points={[0, 0, el.width, 0]}
                    stroke={el.fill}
                    strokeWidth={4}
                    {...shapeHandlers}
                  />
                );
              }
              return (
                <Rect
                  key={el.id}
                  ref={setNodeRef(el.id) as never}
                  x={el.x}
                  y={el.y}
                  width={el.width}
                  height={el.height}
                  fill={el.fill}
                  stroke={el.stroke}
                  cornerRadius={el.shape === "triangle" ? 0 : 4}
                  {...shapeHandlers}
                />
              );
            }
            // bubble
            return (
              <Rect
                key={el.id}
                ref={setNodeRef(el.id) as never}
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                fill={el.fill}
                stroke={el.stroke}
                strokeWidth={2}
                cornerRadius={16}
                rotation={el.rotation}
                draggable
                onClick={handlers.onClick}
                onTap={handlers.onClick}
                onDragEnd={(e) => handlers.onDragEnd(e.target.x(), e.target.y())}
                onTransformEnd={(e) => {
                  const node = e.target;
                  const scaleX = node.scaleX();
                  const scaleY = node.scaleY();
                  node.scaleX(1);
                  node.scaleY(1);
                  handlers.onTransformEnd({
                    x: node.x(),
                    y: node.y(),
                    width: Math.max(20, node.width() * scaleX),
                    height: Math.max(20, node.height() * scaleY),
                    rotation: node.rotation(),
                  });
                }}
              />
            );
          })}
          {page.elements
            .filter((el) => el.type === "bubble")
            .map((el) => (
              <Text
                key={`${el.id}-label`}
                x={el.x + 12}
                y={el.y + 12}
                width={el.width - 24}
                height={el.height - 24}
                text={(el as Extract<CanvasElement, { type: "bubble" }>).text}
                fontSize={(el as Extract<CanvasElement, { type: "bubble" }>).fontSize}
                fill={(el as Extract<CanvasElement, { type: "bubble" }>).color}
                align="center"
                verticalAlign="middle"
                listening={false}
              />
            ))}
          <Transformer ref={trRef} rotateEnabled />
        </Layer>
      </Stage>
    </div>
  );
}
