import { CanvasElement, Project, ShapeKind } from "./types";
import { newId } from "./id";

function esc(s: string | undefined | null) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

function elStyle(el: CanvasElement): string {
  const common = `position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;opacity:${el.opacity};transform:rotate(${el.rotation}deg);`;
  if (el.type === "text") {
    return (
      common +
      `font-size:${el.fontSize}px;font-family:${el.fontFamily};color:${el.color};text-align:${el.align};` +
      `font-weight:${el.bold ? "bold" : "normal"};font-style:${el.italic ? "italic" : "normal"};` +
      `text-decoration:${el.underline ? "underline" : "none"};text-transform:${el.uppercase ? "uppercase" : "none"};` +
      `letter-spacing:${el.letterSpacing}px;line-height:${el.lineHeight};white-space:pre-wrap;`
    );
  }
  if (el.type === "shape") {
    return common + `background:${el.fill};border:1px solid ${el.stroke === "transparent" ? "transparent" : el.stroke};border-radius:4px;`;
  }
  if (el.type === "bubble") {
    return common + `background:${el.fill};border:2px solid ${el.stroke};border-radius:16px;font-size:${el.fontSize}px;font-family:${el.fontFamily};color:${el.color};padding:8px;box-sizing:border-box;white-space:pre-wrap;`;
  }
  return common;
}

export function generateEditableHtml(project: Project): string {
  const pages = project.pages
    .map((page) => {
      const bg = page.backgroundImage ? `background-image:url('${page.backgroundImage}');background-size:cover;` : `background:${page.background};`;
      const elements = page.elements
        .map((el) => {
          const dataAttrs = `data-type="${el.type}" data-x="${el.x}" data-y="${el.y}" data-width="${el.width}" data-height="${el.height}" data-rotation="${el.rotation}" data-opacity="${el.opacity}"`;
          if (el.type === "text") {
            return `  <div class="bb-el" ${dataAttrs} data-bold="${el.bold}" data-italic="${el.italic}" data-underline="${el.underline}" data-uppercase="${el.uppercase}" data-align="${el.align}" data-vertical-align="${el.verticalAlign}" data-letter-spacing="${el.letterSpacing}" data-line-height="${el.lineHeight}" data-font-family="${esc(el.fontFamily)}" data-color="${el.color}" style="${elStyle(el)}">${esc(el.text)}</div>`;
          }
          if (el.type === "image") {
            return `  <img class="bb-el" ${dataAttrs} data-grayscale="${el.grayscale}" src="${el.src}" style="${elStyle(el)}" />`;
          }
          if (el.type === "shape") {
            return `  <div class="bb-el" ${dataAttrs} data-shape="${el.shape}" data-fill="${el.fill}" data-stroke="${el.stroke}" style="${elStyle(el)}"></div>`;
          }
          return `  <div class="bb-el" ${dataAttrs} data-fill="${el.fill}" data-stroke="${el.stroke}" data-font-size="${el.fontSize}" data-font-family="${esc(el.fontFamily)}" data-color="${el.color}" style="${elStyle(el)}">${esc(el.text)}</div>`;
        })
        .join("\n");
      return `<div class="bb-page" data-bg="${page.background}" style="position:relative;width:${project.pageWidth}px;height:${project.pageHeight}px;${bg}overflow:hidden;margin:0 0 24px;">\n${elements}\n</div>`;
    })
    .join("\n\n");

  return `<!doctype html>
<html lang="sk">
<head>
<meta charset="utf-8" />
<title>${esc(project.name)}</title>
<style>
  body { margin: 0; background: #737373; padding: 24px; font-family: Arial, sans-serif; }
  .bb-el { box-sizing: border-box; }
</style>
</head>
<body>
${pages}
</body>
</html>`;
}

function num(el: Element, attr: string, fallback: number): number {
  const v = el.getAttribute(attr);
  const n = v === null ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function bool(el: Element, attr: string): boolean {
  return el.getAttribute(attr) === "true";
}

export function parseEditableHtml(html: string): Project | null {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const pageNodes = Array.from(doc.querySelectorAll(".bb-page"));
  if (pageNodes.length === 0) return null;

  const pages = pageNodes.map((pageEl) => {
    const elements: CanvasElement[] = Array.from(pageEl.querySelectorAll(".bb-el")).map((el) => {
      const type = el.getAttribute("data-type") || "text";
      const common = {
        id: newId(),
        x: num(el, "data-x", 0),
        y: num(el, "data-y", 0),
        width: num(el, "data-width", 100),
        height: num(el, "data-height", 40),
        rotation: num(el, "data-rotation", 0),
        opacity: num(el, "data-opacity", 1),
        locked: false,
      };
      if (type === "image") {
        return { ...common, type: "image", src: el.getAttribute("src") || "", grayscale: bool(el, "data-grayscale") } as CanvasElement;
      }
      if (type === "shape") {
        return {
          ...common,
          type: "shape",
          shape: (el.getAttribute("data-shape") as ShapeKind) || "rect",
          fill: el.getAttribute("data-fill") || "#cccccc",
          stroke: el.getAttribute("data-stroke") || "transparent",
        } as CanvasElement;
      }
      if (type === "bubble") {
        return {
          ...common,
          type: "bubble",
          text: el.textContent || "",
          fill: el.getAttribute("data-fill") || "#fef3c7",
          stroke: el.getAttribute("data-stroke") || "#92400e",
          fontSize: num(el, "data-font-size", 14),
          fontFamily: el.getAttribute("data-font-family") || "Arial, sans-serif",
          color: el.getAttribute("data-color") || "#333333",
        } as CanvasElement;
      }
      return {
        ...common,
        type: "text",
        text: el.textContent || "",
        fontSize: num(el, "data-font-size", 14) || parseFloat((el as HTMLElement).style.fontSize) || 14,
        fontFamily: el.getAttribute("data-font-family") || "Arial, sans-serif",
        color: el.getAttribute("data-color") || "#222222",
        align: (el.getAttribute("data-align") as "left" | "center" | "right") || "left",
        verticalAlign: (el.getAttribute("data-vertical-align") as "top" | "middle" | "bottom") || "top",
        bold: bool(el, "data-bold"),
        italic: bool(el, "data-italic"),
        underline: bool(el, "data-underline"),
        uppercase: bool(el, "data-uppercase"),
        letterSpacing: num(el, "data-letter-spacing", 0),
        lineHeight: num(el, "data-line-height", 1.3),
      } as CanvasElement;
    });
    return {
      id: newId(),
      background: pageEl.getAttribute("data-bg") || "#ffffff",
      backgroundImage: null,
      elements,
    };
  });

  const width = num(pageNodes[0], "data-width", 794) || 794;
  return {
    id: newId(),
    name: doc.title || "Projekt",
    pageWidth: (pageNodes[0] as HTMLElement).style.width ? parseFloat((pageNodes[0] as HTMLElement).style.width) : width || 794,
    pageHeight: (pageNodes[0] as HTMLElement).style.height ? parseFloat((pageNodes[0] as HTMLElement).style.height) : 1123,
    pages,
  };
}
