import { newId } from "./id";
import { CanvasElement, ImageElement, Page, Project, TextElement } from "./types";

export const PAGE_W = 794;
export const PAGE_H = 1123;
const MARGIN = 50;
export const CONTENT_W = PAGE_W - MARGIN * 2;
const GAP = 12;

function estLines(text: string, fontSize: number, width: number) {
  const charsPerLine = Math.max(8, Math.floor(width / (fontSize * 0.52)));
  let total = 0;
  for (const line of String(text || "").split("\n")) {
    total += Math.max(1, Math.ceil(line.length / charsPerLine));
  }
  return total;
}

function textHeight(text: string, fontSize: number, width: number, lineHeightMult = 1.35) {
  return estLines(text, fontSize, width) * fontSize * lineHeightMult + 8;
}

function baseText(overrides: Partial<Omit<TextElement, "type">> & { text: string }): TextElement {
  return {
    id: newId(),
    type: "text" as const,
    x: MARGIN,
    y: 0,
    width: CONTENT_W,
    height: 20,
    rotation: 0,
    opacity: 1,
    locked: false,
    fontSize: 14,
    fontFamily: "Arial, sans-serif",
    color: "#2b2b26",
    align: "left" as const,
    verticalAlign: "top" as const,
    bold: false,
    italic: false,
    underline: false,
    uppercase: false,
    letterSpacing: 0,
    lineHeight: 1.35,
    ...overrides,
  };
}

function baseImage(src: string, overrides: Partial<Omit<ImageElement, "type" | "src">> = {}): ImageElement {
  return {
    id: newId(),
    type: "image" as const,
    x: MARGIN,
    y: 0,
    width: CONTENT_W,
    height: 240,
    rotation: 0,
    opacity: 1,
    locked: false,
    grayscale: false,
    src,
    ...overrides,
  };
}

export class Flow {
  pages: Page[] = [];
  private cursorY = MARGIN;
  private curElements: CanvasElement[] = [];
  constructor(private background: string) {}

  get y() {
    return this.cursorY;
  }
  set y(v: number) {
    this.cursorY = v;
  }

  private ensureSpace(h: number) {
    if (this.cursorY + h > PAGE_H - MARGIN) {
      this.pages.push({ id: newId(), background: this.background, backgroundImage: null, elements: this.curElements });
      this.curElements = [];
      this.cursorY = MARGIN;
    }
  }

  addParagraph(text: string, opts: { fontSize?: number; bold?: boolean; italic?: boolean; color?: string; align?: "left" | "center" | "right"; fontFamily?: string } = {}) {
    if (!text) return;
    const fontSize = opts.fontSize || 14;
    const h = textHeight(text, fontSize, CONTENT_W);
    this.ensureSpace(h);
    this.curElements.push(
      baseText({
        y: this.cursorY,
        height: h,
        text,
        fontSize,
        bold: !!opts.bold,
        italic: !!opts.italic,
        color: opts.color || "#2b2b26",
        align: opts.align || "left",
        fontFamily: opts.fontFamily || "Arial, sans-serif",
      })
    );
    this.cursorY += h + GAP;
  }

  addHeading(text: string, level: 1 | 2 | 3 | 4 | 5 | 6) {
    if (!text) return;
    const sizes = { 1: 28, 2: 23, 3: 19, 4: 16, 5: 15, 6: 14 };
    const fontSize = sizes[level];
    const h = textHeight(text, fontSize, CONTENT_W, 1.25);
    this.ensureSpace(h + 6);
    this.curElements.push(baseText({ y: this.cursorY, height: h, text, fontSize, bold: true, color: "#2f4f3a", fontFamily: "Georgia, serif" }));
    this.cursorY += h + GAP;
  }

  addImage(src: string, aspect = 0.65) {
    if (!src) return;
    const h = Math.min(420, CONTENT_W * aspect);
    this.ensureSpace(h);
    this.curElements.push(baseImage(src, { y: this.cursorY, height: h }));
    this.cursorY += h + GAP;
  }

  finish() {
    if (this.curElements.length > 0 || this.pages.length === 0) {
      this.pages.push({ id: newId(), background: this.background, backgroundImage: null, elements: this.curElements });
    }
    this.curElements = [];
    this.cursorY = MARGIN;
  }
}

export function buildProject(name: string, pages: Page[]): Project {
  return { id: newId(), name, pageWidth: PAGE_W, pageHeight: PAGE_H, pages };
}
