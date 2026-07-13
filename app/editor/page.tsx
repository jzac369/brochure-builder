"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { EditorProvider, useEditor, loadFromStorage } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { templates } from "@/lib/templates";
import PageCanvas from "@/components/PageCanvasLoader";
import Toolbar from "@/components/Toolbar";
import PageList from "@/components/PageList";
import PropertyPanel from "@/components/PropertyPanel";
import { exportProjectToPdf, exportProjectToHtml } from "@/lib/export";
import { Project } from "@/lib/types";

function EditorInner() {
  const { project, currentPageIndex } = useEditor();
  const page = project.pages[currentPageIndex];
  const exportNodesRef = useRef<Record<string, HTMLElement | null>>({});

  const handleExportPdf = async () => {
    const nodes = project.pages.map((p) => exportNodesRef.current[p.id]).filter(Boolean) as HTMLElement[];
    await exportProjectToPdf(project, nodes);
  };

  const handleExportHtml = async () => {
    const nodes = project.pages.map((p) => exportNodesRef.current[p.id]).filter(Boolean) as HTMLElement[];
    await exportProjectToHtml(project, nodes);
  };

  return (
    <div className="flex h-screen flex-col">
      <Toolbar onExportPdf={handleExportPdf} onExportHtml={handleExportHtml} />
      <div className="flex flex-1 overflow-hidden">
        <PageList />
        <div className="flex flex-1 items-start justify-center overflow-auto bg-slate-100 p-8">
          {page && (
            <div className="shadow-lg" style={{ width: project.pageWidth, height: project.pageHeight }}>
              <PageCanvas page={page} width={project.pageWidth} height={project.pageHeight} />
            </div>
          )}
        </div>
        <PropertyPanel />
      </div>

      {/* Off-screen render of all pages, used for PDF/HTML export */}
      <div style={{ position: "fixed", left: -99999, top: 0 }} aria-hidden>
        {project.pages.map((p) => (
          <div key={p.id} ref={(node) => { exportNodesRef.current[p.id] = node; }}>
            <PageCanvas page={p} width={project.pageWidth} height={project.pageHeight} />
          </div>
        ))}
      </div>
    </div>
  );
}

function EditorPageContent() {
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const templateId = searchParams.get("template");
  const [initialProject] = useState<Project>(() => {
    const saved = loadFromStorage();
    if (saved) return saved;
    if (templateId) {
      const tpl = templates.find((tt) => tt.id === templateId);
      if (tpl) return tpl.build();
    }
    return templates[templates.length - 1].build();
  });
  void t;

  return (
    <EditorProvider initialProject={initialProject}>
      <EditorInner />
    </EditorProvider>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorPageContent />
    </Suspense>
  );
}
