"use client";

import { useRef, useEffect, useState } from "react";
import { Stage, Layer, Rect, Circle, Text, Transformer, Line, Star, Shape, Image as KonvaImageTag } from "react-konva";
import Konva from "konva";
import { Page, CanvasElement, TextElement, BubbleElement } from "@/lib/types";
import { useEditor } from "@/lib/store";
import ImageNode from "./ImageNode";

function textDecoration(el: TextElement) {
  return el.underline ? "underline" : "";
}

function displayText(text: string, uppercase: boolean) {
  return uppercase ? text.toUpperCase() : text;
}

export default function PageCanvas({
  page,
  width,
  height,
  interactive = true,
  stageRef,
}: {
  page: Page;
  width: number;
  height: number;
  interactive?: boolean;
  stageRef?: (el: HTMLDivElement | null) => void;
}) {
  const { selectedElementId, selectElement, updateElement } = useEditor();
  const trRef = useRef<Konva.Transformer>(null);
  const nodeRefs = useRef<Record<string, Konva.Node>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  useEffect(() => {
    if (stageRef) stageRef(containerRef.current);
  }, [stageRef]);

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const el = page.elements.find((e) => e.id === selectedElementId);
    const node = selectedElementId ? nodeRefs.current[selectedElementId] : null;
    if (node && !(el && el.locked)) {
      tr.nodes([node]);
      tr.getLayer()?.batchDraw();
    } else {
      tr.nodes([]);
    }
  }, [selectedElementId, page.elements]);

  const setNodeRef = (id: string) => (node: unknown) => {
    if (node) nodeRefs.current[id] = node as Konva.Node;
  };

  const startEditing = (el: TextElement | BubbleElement) => {
    setEditingId(el.id);
    setEditingValue(el.text);
  };

  const commitEditing = () => {
    if (editingId) updateElement(editingId, { text: editingValue } as Partial<CanvasElement>);
    setEditingId(null);
  };

  const commonHandlers = (el: CanvasElement) => ({
    onClick: () => selectElement(el.id),
    onDragEnd: (x: number, y: number) => updateElement(el.id, { x, y }),
    onTransformEnd: (attrs: { x: number; y: number; width: number; height: number; rotation: number }) =>
      updateElement(el.id, attrs),
  });

  const editingEl = editingId ? (page.elements.find((e) => e.id === editingId) as TextElement | BubbleElement | undefined) : null;

  return (
    <div ref={containerRef} data-page-id={page.id} style={{ width, height, position: "relative", overflow: "hidden" }}>
      <Stage
        width={width}
        height={height}
        onMouseDown={(e) => {
          if (interactive && e.target === e.target.getStage()) selectElement(null);
        }}
      >
        <Layer>
          <Rect x={0} y={0} width={width} height={height} fill={page.background} />
          {page.backgroundImage && <BackgroundImageNode src={page.backgroundImage} width={width} height={height} />}
          {page.elements.map((el) => {
            const handlers = commonHandlers(el);
            const draggable = interactive && !el.locked;
            if (el.type === "text") {
              return (
                <Text
                  key={el.id}
                  ref={setNodeRef(el.id) as never}
                  x={el.x}
                  y={el.y}
                  width={el.width}
                  height={el.height}
                  text={displayText(el.text, el.uppercase)}
                  fontSize={el.fontSize}
                  fontFamily={el.fontFamily}
                  fill={el.color}
                  align={el.align}
                  verticalAlign={el.verticalAlign}
                  letterSpacing={el.letterSpacing}
                  lineHeight={el.lineHeight}
                  textDecoration={textDecoration(el)}
                  fontStyle={`${el.italic ? "italic" : "normal"} ${el.bold ? "bold" : ""}`.trim()}
                  rotation={el.rotation}
                  opacity={editingId === el.id ? 0 : el.opacity}
                  draggable={draggable}
                  onClick={handlers.onClick}
                  onTap={handlers.onClick}
                  onDblClick={() => interactive && !el.locked && startEditing(el)}
                  onDblTap={() => interactive && !el.locked && startEditing(el)}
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
                      height: Math.max(16, node.height() * scaleY),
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
                  opacity={el.opacity}
                  grayscale={el.grayscale}
                  draggable={draggable}
                  onClick={handlers.onClick}
                  onDragEnd={handlers.onDragEnd}
                  onTransformEnd={handlers.onTransformEnd}
                />
              );
            }
            if (el.type === "shape") {
              const shapeHandlers = {
                draggable,
                rotation: el.rotation,
                opacity: el.opacity,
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
              if (el.shape === "star") {
                return (
                  <Star
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x + el.width / 2}
                    y={el.y + el.height / 2}
                    numPoints={5}
                    innerRadius={el.width / 4}
                    outerRadius={el.width / 2}
                    fill={el.fill}
                    stroke={el.stroke}
                    {...shapeHandlers}
                  />
                );
              }
              if (el.shape === "triangle") {
                return (
                  <Line
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x}
                    y={el.y}
                    points={[el.width / 2, 0, el.width, el.height, 0, el.height]}
                    closed
                    fill={el.fill}
                    stroke={el.stroke}
                    {...shapeHandlers}
                  />
                );
              }
              if (el.shape === "arrow") {
                const w = el.width, h = el.height;
                return (
                  <Line
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x}
                    y={el.y}
                    points={[0, h * 0.35, w * 0.6, h * 0.35, w * 0.6, 0, w, h / 2, w * 0.6, h, w * 0.6, h * 0.65, 0, h * 0.65]}
                    closed
                    fill={el.fill}
                    stroke={el.stroke}
                    {...shapeHandlers}
                  />
                );
              }
              if (el.shape === "check") {
                return (
                  <Line
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x}
                    y={el.y}
                    points={[0, el.height * 0.5, el.width * 0.4, el.height, el.width, 0]}
                    stroke={el.fill}
                    strokeWidth={Math.max(4, el.width * 0.12)}
                    lineCap="round"
                    lineJoin="round"
                    {...shapeHandlers}
                  />
                );
              }
              if (el.shape === "heart") {
                return (
                  <Shape
                    key={el.id}
                    ref={setNodeRef(el.id) as never}
                    x={el.x}
                    y={el.y}
                    width={el.width}
                    height={el.height}
                    fill={el.fill}
                    stroke={el.stroke}
                    sceneFunc={(ctx, shape) => {
                      const w = el.width, h = el.height;
                      ctx.beginPath();
                      ctx.moveTo(w / 2, h * 0.3);
                      ctx.bezierCurveTo(w / 2, 0, 0, 0, 0, h * 0.3);
                      ctx.bezierCurveTo(0, h * 0.6, w / 2, h * 0.8, w / 2, h);
                      ctx.bezierCurveTo(w / 2, h * 0.8, w, h * 0.6, w, h * 0.3);
                      ctx.bezierCurveTo(w, 0, w / 2, 0, w / 2, h * 0.3);
                      ctx.closePath();
                      ctx.fillStrokeShape(shape);
                    }}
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
                  cornerRadius={4}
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
                opacity={el.opacity}
                draggable={draggable}
                onClick={handlers.onClick}
                onTap={handlers.onClick}
                onDblClick={() => interactive && !el.locked && startEditing(el)}
                onDblTap={() => interactive && !el.locked && startEditing(el)}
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
            .filter((el): el is Extract<CanvasElement, { type: "bubble" }> => el.type === "bubble")
            .map((el) => (
              <Text
                key={`${el.id}-label`}
                x={el.x + 12}
                y={el.y + 12}
                width={el.width - 24}
                height={el.height - 24}
                text={el.text}
                fontSize={el.fontSize}
                fontFamily={el.fontFamily}
                fill={el.color}
                align="center"
                verticalAlign="middle"
                opacity={editingId === el.id ? 0 : el.opacity}
                listening={false}
              />
            ))}
          {interactive && <Transformer ref={trRef} rotateEnabled />}
        </Layer>
      </Stage>

      {editingEl && (
        <textarea
          autoFocus
          value={editingValue}
          onChange={(e) => setEditingValue(e.target.value)}
          onBlur={commitEditing}
          onKeyDown={(e) => {
            if (e.key === "Escape") setEditingId(null);
            if (e.key === "Enter" && !e.shiftKey && editingEl.type === "text") {
              e.preventDefault();
              commitEditing();
            }
          }}
          style={{
            position: "absolute",
            top: editingEl.y,
            left: editingEl.x,
            width: editingEl.width,
            height: editingEl.height,
            fontSize: editingEl.fontSize,
            fontFamily: "fontFamily" in editingEl ? editingEl.fontFamily : "inherit",
            color: editingEl.color,
            textAlign: editingEl.type === "text" ? editingEl.align : "center",
            border: "1px dashed #6366f1",
            background: "rgba(255,255,255,0.9)",
            resize: "none",
            outline: "none",
            padding: 2,
            lineHeight: editingEl.type === "text" ? editingEl.lineHeight : 1.2,
          }}
        />
      )}
    </div>
  );
}

function BackgroundImageNode({ src, width, height }: { src: string; width: number; height: number }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const image = new window.Image();
    image.src = src;
    image.onload = () => setImg(image);
  }, [src]);
  if (!img) return null;
  return <KonvaImageTag image={img} x={0} y={0} width={width} height={height} listening={false} />;
}
