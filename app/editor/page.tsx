"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { EditorProvider, useEditor, loadFromStorage } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { templates } from "@/lib/templates";
import PageCanvas from "@/components/PageCanvasLoader";
import Toolbar from "@/components/Toolbar";
import PageList from "@/components/PageList";
import PropertyPanel from "@/components/PropertyPanel";
import CodeView from "@/components/CodeView";
import { exportProjectToPdf, exportProjectToHtml, exportProjectToPng, printProject } from "@/lib/export";
import { Project } from "@/lib/types";
import ErrorBoundary from "@/components/ErrorBoundary";

function EditorInner() {
  const {
    project,
    currentPageIndex,
    selectedElementId,
    deleteElement,
    duplicateElement,
    copyElement,
    pasteElement,
    undo,
    redo,
  } = useEditor();
  const page = project.pages[currentPageIndex];
  const exportNodesRef = useRef<Record<string, HTMLElement | null>>({});
  const [zoom, setZoom] = useState(1);
  const [codeViewOpen, setCodeViewOpen] = useState(false);

  const handleExportPdf = async () => {
    const nodes = project.pages.map((p) => exportNodesRef.current[p.id]).filter(Boolean) as HTMLElement[];
    await exportProjectToPdf(project, nodes);
  };

  const handleExportHtml = async () => {
    const nodes = project.pages.map((p) => exportNodesRef.current[p.id]).filter(Boolean) as HTMLElement[];
    await exportProjectToHtml(project, nodes);
  };

  const handleExportPng = async () => {
    const nodes = project.pages.map((p) => exportNodesRef.current[p.id]).filter(Boolean) as HTMLElement[];
    await exportProjectToPng(project, nodes);
  };

  const handlePrint = async () => {
    const nodes = project.pages.map((p) => exportNodesRef.current[p.id]).filter(Boolean) as HTMLElement[];
    await printProject(nodes);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return;
      const mod = e.ctrlKey || e.metaKey;
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedElementId) {
          e.preventDefault();
          deleteElement(selectedElementId);
        }
      } else if (mod && e.key.toLowerCase() === "d") {
        if (selectedElementId) {
          e.preventDefault();
          duplicateElement(selectedElementId);
        }
      } else if (mod && e.key.toLowerCase() === "c") {
        if (selectedElementId) copyElement(selectedElementId);
      } else if (mod && e.key.toLowerCase() === "v") {
        pasteElement();
      } else if (mod && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if (mod && (e.key.toLowerCase() === "y" || (e.shiftKey && e.key.toLowerCase() === "z"))) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selectedElementId, deleteElement, duplicateElement, copyElement, pasteElement, undo, redo]);

  return (
    <div className="flex h-screen flex-col">
      <Toolbar
        onExportPdf={handleExportPdf}
        onExportHtml={handleExportHtml}
        onExportPng={handleExportPng}
        onPrint={handlePrint}
        onToggleCode={() => setCodeViewOpen((v) => !v)}
        codeViewActive={codeViewOpen}
      />
      {codeViewOpen ? (
        <CodeView onClose={() => setCodeViewOpen(false)} />
      ) : (
        <div className="flex flex-1 overflow-hidden">
          <PageList />
          <div className="relative flex flex-1 items-start justify-center overflow-auto bg-slate-100 p-8">
            {page && (
              <div
                className="rounded-sm shadow-lg"
                style={{ width: project.pageWidth * zoom, height: project.pageHeight * zoom }}
              >
                <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left" }}>
                  <PageCanvas page={page} width={project.pageWidth} height={project.pageHeight} />
                </div>
              </div>
            )}
            <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1 py-1 shadow-sm">
              <button className="icon-btn" onClick={() => setZoom((z) => Math.max(0.25, z - 0.1))}>
                <ZoomOut size={16} />
              </button>
              <span className="w-10 text-center text-xs text-slate-500">{Math.round(zoom * 100)}%</span>
              <button className="icon-btn" onClick={() => setZoom((z) => Math.min(2, z + 0.1))}>
                <ZoomIn size={16} />
              </button>
              <button className="icon-btn" title="Fit" onClick={() => setZoom(1)}>
                <Maximize2 size={16} />
              </button>
            </div>
          </div>
          <PropertyPanel />
        </div>
      )}

      {/* Off-screen render of all pages, used for PDF/HTML/PNG export */}
      <div style={{ position: "fixed", left: -99999, top: 0 }} aria-hidden>
        {project.pages.map((p) => (
          <div key={p.id} ref={(node) => { exportNodesRef.current[p.id] = node; }}>
            <PageCanvas page={p} width={project.pageWidth} height={project.pageHeight} interactive={false} />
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
      <ErrorBoundary>
        <EditorInner />
      </ErrorBoundary>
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
