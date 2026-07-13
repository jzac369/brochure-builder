export type ElementType = "text" | "image" | "shape" | "bubble";

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface TextElement extends BaseElement {
  type: "text";
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: "left" | "center" | "right";
  bold: boolean;
  italic: boolean;
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string;
}

export interface ShapeElement extends BaseElement {
  type: "shape";
  shape: "rect" | "circle" | "triangle" | "line";
  fill: string;
  stroke: string;
}

export interface BubbleElement extends BaseElement {
  type: "bubble";
  text: string;
  fill: string;
  stroke: string;
  fontSize: number;
  color: string;
}

export type CanvasElement = TextElement | ImageElement | ShapeElement | BubbleElement;

export interface Page {
  id: string;
  background: string;
  elements: CanvasElement[];
}

export interface Project {
  id: string;
  name: string;
  pageWidth: number;
  pageHeight: number;
  pages: Page[];
}
