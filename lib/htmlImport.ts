import { Project } from "./types";
import { Flow, buildProject } from "./htmlFlow";

const HEADING_TAGS: Record<string, 1 | 2 | 3 | 4 | 5 | 6> = {
  H1: 1,
  H2: 2,
  H3: 3,
  H4: 4,
  H5: 5,
  H6: 6,
};

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "IFRAME"]);
const CONTAINER_TAGS = new Set(["DIV", "SECTION", "ARTICLE", "MAIN", "BODY", "HEADER", "FOOTER", "ASIDE", "UL", "OL", "TABLE", "TBODY", "TR", "FIGURE"]);

function hasBlockDescendant(el: Element): boolean {
  for (const child of Array.from(el.children)) {
    if (SKIP_TAGS.has(child.tagName)) continue;
    if (HEADING_TAGS[child.tagName] || child.tagName === "P" || child.tagName === "IMG" || child.tagName === "LI" || child.tagName === "BLOCKQUOTE") {
      return true;
    }
    if (hasBlockDescendant(child)) return true;
  }
  return false;
}

function walk(el: Element, flow: Flow) {
  for (const child of Array.from(el.children)) {
    if (SKIP_TAGS.has(child.tagName)) continue;

    const level = HEADING_TAGS[child.tagName];
    if (level) {
      flow.addHeading(child.textContent?.trim() || "", level);
      continue;
    }
    if (child.tagName === "IMG") {
      const src = child.getAttribute("src");
      if (src) flow.addImage(src);
      continue;
    }
    if (child.tagName === "BLOCKQUOTE") {
      flow.addParagraph(child.textContent?.trim() || "", { italic: true });
      continue;
    }
    if (child.tagName === "LI") {
      flow.addParagraph("• " + (child.textContent?.trim() || ""), { fontSize: 13.5 });
      continue;
    }
    if (child.tagName === "P") {
      flow.addParagraph(child.textContent?.trim() || "");
      continue;
    }
    if (CONTAINER_TAGS.has(child.tagName)) {
      if (hasBlockDescendant(child)) {
        walk(child, flow);
      } else {
        const text = child.textContent?.trim();
        if (text && text.length > 1) flow.addParagraph(text);
      }
      continue;
    }
    // Unknown inline-ish element: try its text content directly, else recurse.
    if (hasBlockDescendant(child)) {
      walk(child, flow);
    } else {
      const text = child.textContent?.trim();
      if (text && text.length > 1) flow.addParagraph(text);
    }
  }
}

export function importGenericHtml(doc: Document, name: string): Project | null {
  const body = doc.body;
  if (!body) return null;
  const flow = new Flow("#ffffff");
  walk(body, flow);
  flow.finish();
  if (flow.pages.every((p) => p.elements.length === 0)) return null;
  const title = doc.title?.trim();
  return buildProject(title || name, flow.pages);
}
