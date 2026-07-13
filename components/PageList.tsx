"use client";

import { Plus, Copy, X, ImageIcon } from "lucide-react";
import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { PAGE_SIZES } from "@/lib/types";

export default function PageList() {
  const {
    project,
    currentPageIndex,
    setCurrentPageIndex,
    addPage,
    deletePage,
    duplicatePage,
    reorderPages,
    setPageBackground,
    setPageBackgroundImage,
    setPageSize,
  } = useEditor();
  const { t } = useI18n();
  const currentPage = project.pages[currentPageIndex];

  const currentSizeKey =
    Object.entries(PAGE_SIZES).find(([, s]) => s.width === project.pageWidth && s.height === project.pageHeight)?.[0] ?? "custom";

  const handleBgImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPageBackgroundImage(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="flex w-52 shrink-0 flex-col border-r border-slate-200 bg-slate-50 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">{t("editor.pages")}</span>
        <button className="icon-btn" onClick={addPage} title={t("editor.addPage")}>
          <Plus size={16} />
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
              className={`group relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg border text-xs ${
                i === currentPageIndex ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-300"
              }`}
              style={{
                background: page.backgroundImage ? `url(${page.backgroundImage}) center/cover` : page.background,
              }}
            >
              <span className="rounded bg-white/70 px-1.5 py-0.5 text-slate-600">{i + 1}</span>
              <span className="absolute right-1 top-1 hidden gap-0.5 group-hover:flex">
                <span
                  role="button"
                  title={t("editor.duplicatePage")}
                  onClick={(e) => {
                    e.stopPropagation();
                    duplicatePage(page.id);
                  }}
                  className="flex h-5 w-5 items-center justify-center rounded bg-white/90 text-slate-600 hover:text-indigo-600"
                >
                  <Copy size={12} />
                </span>
                {project.pages.length > 1 && (
                  <span
                    role="button"
                    title={t("editor.deletePage")}
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(page.id);
                    }}
                    className="flex h-5 w-5 items-center justify-center rounded bg-white/90 text-red-500 hover:text-red-700"
                  >
                    <X size={12} />
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex flex-col gap-2 border-t border-slate-200 pt-3">
        <div>
          <label className="mb-1 block text-xs text-slate-500">{t("editor.pageSize")}</label>
          <select
            className="w-full rounded border border-slate-300 p-1 text-xs"
            value={currentSizeKey}
            onChange={(e) => {
              const s = PAGE_SIZES[e.target.value];
              if (s) setPageSize(s.width, s.height);
            }}
          >
            {Object.entries(PAGE_SIZES).map(([key, s]) => (
              <option key={key} value={key}>
                {s.label}
              </option>
            ))}
            {currentSizeKey === "custom" && <option value="custom">Custom</option>}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">{t("editor.pageBackground")}</label>
          <input type="color" value={currentPage?.background ?? "#ffffff"} onChange={(e) => setPageBackground(e.target.value)} />
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-600">
          <ImageIcon size={14} />
          {t("editor.pageBackgroundImage")}
          <input type="file" accept="image/*" className="hidden" onChange={handleBgImage} />
        </label>
        {currentPage?.backgroundImage && (
          <button className="text-left text-xs text-red-500 hover:underline" onClick={() => setPageBackgroundImage(null)}>
            ✕ {t("editor.pageBackgroundImage")}
          </button>
        )}
      </div>
    </div>
  );
}
