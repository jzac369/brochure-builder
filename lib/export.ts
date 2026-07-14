import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Project } from "./types";
import { parseEditableHtml } from "./htmlCode";
import { importGenericHtml } from "./htmlImport";

const DATA_MARKER_ID = "__brochure_builder_data__";

export async function exportProjectToPdf(project: Project, pageNodes: HTMLElement[]) {
  const pdf = new jsPDF({
    unit: "px",
    format: [project.pageWidth, project.pageHeight],
    orientation: project.pageWidth > project.pageHeight ? "landscape" : "portrait",
  });

  for (let i = 0; i < pageNodes.length; i++) {
    const canvas = await html2canvas(pageNodes[i], { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/jpeg", 0.92);
    if (i > 0) pdf.addPage([project.pageWidth, project.pageHeight]);
    pdf.addImage(imgData, "JPEG", 0, 0, project.pageWidth, project.pageHeight);
  }

  pdf.save(`${project.name || "brozurka"}.pdf`);
}

async function renderPagesToImages(pageNodes: HTMLElement[]) {
  const imgs: string[] = [];
  for (const node of pageNodes) {
    const canvas = await html2canvas(node, { scale: 2, useCORS: true });
    imgs.push(canvas.toDataURL("image/png"));
  }
  return imgs;
}

export async function exportProjectToHtml(project: Project, pageNodes: HTMLElement[]) {
  const imgs = await renderPagesToImages(pageNodes);
  const dataJson = JSON.stringify(project).replace(/</g, "\\u003c");

  const html = `<!doctype html>
<html lang="sk">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(project.name)}</title>
<style>
  body { margin: 0; background: #737373; display: flex; flex-direction: column; align-items: center; gap: 24px; padding: 24px; }
  img { max-width: 100%; box-shadow: 0 4px 16px rgba(0,0,0,0.3); }
  @media print { body { background: #fff; padding: 0; gap: 0; } img { box-shadow: none; page-break-after: always; max-width: 100%; } }
</style>
</head>
<body>
${imgs.map((src) => `<img src="${src}" alt="page" />`).join("\n")}
<script type="application/json" id="${DATA_MARKER_ID}">${dataJson}</script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.name || "brozurka"}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportProjectToPng(project: Project, pageNodes: HTMLElement[]) {
  const imgs = await renderPagesToImages(pageNodes);
  imgs.forEach((src, i) => {
    const a = document.createElement("a");
    a.href = src;
    a.download = `${project.name || "brozurka"}-${i + 1}.png`;
    a.click();
  });
}

export async function printProject(pageNodes: HTMLElement[]) {
  const imgs = await renderPagesToImages(pageNodes);
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(`<!doctype html><html><head><title>Print</title><style>
    body{margin:0} img{display:block;width:100%;page-break-after:always}
  </style></head><body>${imgs.map((s) => `<img src="${s}" />`).join("")}</body></html>`);
  win.document.close();
  win.onload = () => {
    win.focus();
    win.print();
  };
}

export function exportProjectToJson(project: Project) {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.name || "projekt"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export type HtmlImportMode = "exact" | "code" | "generic" | "images";

export async function importHtmlFile(file: File): Promise<{ project: Project | null; mode: HtmlImportMode }> {
  const text = await file.text();
  const doc = new DOMParser().parseFromString(text, "text/html");

  const dataScript = doc.getElementById(DATA_MARKER_ID);
  if (dataScript?.textContent) {
    try {
      const project = JSON.parse(dataScript.textContent) as Project;
      return { project, mode: "exact" };
    } catch {
      // fall through
    }
  }

  const codeProject = parseEditableHtml(text);
  if (codeProject) return { project: codeProject, mode: "code" };

  const genericProject = importGenericHtml(doc, file.name.replace(/\.html?$/i, ""));
  if (genericProject) return { project: genericProject, mode: "generic" };

  const imgs = Array.from(doc.querySelectorAll("img"))
    .map((img) => img.getAttribute("src"))
    .filter((src): src is string => !!src);

  if (imgs.length === 0) return { project: null, mode: "images" };

  const project: Project = {
    id: crypto.randomUUID(),
    name: file.name.replace(/\.html?$/i, ""),
    pageWidth: 794,
    pageHeight: 1123,
    pages: imgs.map((src) => ({
      id: crypto.randomUUID(),
      background: "#ffffff",
      backgroundImage: src,
      elements: [],
    })),
  };
  return { project, mode: "images" };
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
