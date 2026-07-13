"use client";

import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export default function PageList() {
  const { project, currentPageIndex, setCurrentPageIndex, addPage, deletePage, reorderPages } = useEditor();
  const { t } = useI18n();

  return (
    <div className="w-48 shrink-0 border-r border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">{t("editor.pages")}</span>
        <button className="text-lg leading-none text-slate-600 hover:text-slate-900" onClick={addPage} title={t("editor.addPage")}>
          +
        </button>
      </div>
      <ul className="flex flex-col gap-2">
        {project.pages.map((page, i) => (
          <li key={page.id}>
            <button
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const from = Number(e.dataTransfer.getData("text/plain"));
                reorderPages(from, i);
              }}
              onClick={() => setCurrentPageIndex(i)}
              className={`group relative flex h-24 w-full items-center justify-center rounded border text-xs ${
                i === currentPageIndex ? "border-blue-500 ring-2 ring-blue-200" : "border-slate-300"
              }`}
              style={{ background: page.background }}
            >
              {i + 1}
              {project.pages.length > 1 && (
                <span
                  role="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePage(page.id);
                  }}
                  className="absolute right-1 top-1 hidden rounded bg-white/80 px-1 text-red-500 group-hover:block"
                >
                  ×
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
