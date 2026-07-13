export type ElementType = "text" | "image" | "shape" | "bubble";

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  locked: boolean;
}

export interface TextElement extends BaseElement {
  type: "text";
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: "left" | "center" | "right";
  verticalAlign: "top" | "middle" | "bottom";
  bold: boolean;
  italic: boolean;
  underline: boolean;
  uppercase: boolean;
  letterSpacing: number;
  lineHeight: number;
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  grayscale: boolean;
}

export type ShapeKind = "rect" | "circle" | "triangle" | "line" | "star" | "heart" | "arrow" | "check";

export interface ShapeElement extends BaseElement {
  type: "shape";
  shape: ShapeKind;
  fill: string;
  stroke: string;
}

export interface BubbleElement extends BaseElement {
  type: "bubble";
  text: string;
  fill: string;
  stroke: string;
  fontSize: number;
  fontFamily: string;
  color: string;
}

export type CanvasElement = TextElement | ImageElement | ShapeElement | BubbleElement;

export interface Page {
  id: string;
  background: string;
  backgroundImage: string | null;
  elements: CanvasElement[];
}

export interface Project {
  id: string;
  name: string;
  pageWidth: number;
  pageHeight: number;
  pages: Page[];
}

export const PAGE_SIZES: Record<string, { width: number; height: number; label: string }> = {
  A4: { width: 794, height: 1123, label: "A4" },
  A5: { width: 559, height: 794, label: "A5" },
  Letter: { width: 816, height: 1056, label: "Letter" },
  Square: { width: 900, height: 900, label: "Square" },
};
