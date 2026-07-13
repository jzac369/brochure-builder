import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { Project } from "./types";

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

export async function exportProjectToHtml(project: Project, pageNodes: HTMLElement[]) {
  const imgs: string[] = [];
  for (const node of pageNodes) {
    const canvas = await html2canvas(node, { scale: 2, useCORS: true });
    imgs.push(canvas.toDataURL("image/png"));
  }

  const html = `<!doctype html>
<html lang="sk">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(project.name)}</title>
<style>
  body { margin: 0; background: #737373; display: flex; flex-direction: column; align-items: center; gap: 24px; padding: 24px; }
  img { max-width: 100%; box-shadow: 0 4px 16px rgba(0,0,0,0.3); }
</style>
</head>
<body>
${imgs.map((src) => `<img src="${src}" alt="page" />`).join("\n")}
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

export function exportProjectToJson(project: Project) {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${project.name || "projekt"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}
