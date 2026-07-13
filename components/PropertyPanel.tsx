"use client";

import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { CanvasElement } from "@/lib/types";

const FONTS = ["Georgia, serif", "Arial, sans-serif", "'Courier New', monospace", "'Trebuchet MS', sans-serif", "Verdana, sans-serif"];

export default function PropertyPanel() {
  const { project, currentPageIndex, selectedElementId, updateElement, deleteElement, duplicateElement } = useEditor();
  const { t } = useI18n();
  const page = project.pages[currentPageIndex];
  const el = page?.elements.find((e) => e.id === selectedElementId);

  if (!el) {
    return (
      <div className="w-64 shrink-0 border-l border-slate-200 bg-slate-50 p-3 text-sm text-slate-400">
        {t("editor.properties")}
      </div>
    );
  }

  const patch = (p: Partial<CanvasElement>) => updateElement(el.id, p);

  return (
    <div className="w-64 shrink-0 border-l border-slate-200 bg-slate-50 p-3">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">{t("editor.properties")}</span>
        <div className="flex gap-2 text-xs">
          <button className="text-blue-600 hover:underline" onClick={() => duplicateElement(el.id)}>
            {t("editor.duplicate")}
          </button>
          <button className="text-red-500 hover:underline" onClick={() => deleteElement(el.id)}>
            {t("editor.delete")}
          </button>
        </div>
      </div>

      {(el.type === "text" || el.type === "bubble") && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">Text</label>
          <textarea
            className="w-full rounded border border-slate-300 p-1 text-sm"
            rows={3}
            value={el.text}
            onChange={(e) => patch({ text: e.target.value } as Partial<CanvasElement>)}
          />
        </div>
      )}

      {el.type === "text" && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.font")}</label>
          <select
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={el.fontFamily}
            onChange={(e) => patch({ fontFamily: e.target.value } as Partial<CanvasElement>)}
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>
                {f.split(",")[0].replace(/'/g, "")}
              </option>
            ))}
          </select>
        </div>
      )}

      {(el.type === "text" || el.type === "bubble") && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.fontSize")}</label>
          <input
            type="number"
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={el.fontSize}
            onChange={(e) => patch({ fontSize: Number(e.target.value) } as Partial<CanvasElement>)}
          />
        </div>
      )}

      {el.type === "text" && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.color")}</label>
          <input type="color" value={el.color} onChange={(e) => patch({ color: e.target.value } as Partial<CanvasElement>)} />
        </div>
      )}

      {el.type === "text" && (
        <div className="mb-3 flex gap-2">
          <button
            className={`btn ${el.bold ? "bg-slate-800 text-white" : ""}`}
            onClick={() => patch({ bold: !el.bold } as Partial<CanvasElement>)}
          >
            B
          </button>
          {(["left", "center", "right"] as const).map((a) => (
            <button
              key={a}
              className={`btn ${el.align === a ? "bg-slate-800 text-white" : ""}`}
              onClick={() => patch({ align: a } as Partial<CanvasElement>)}
            >
              {a[0].toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {(el.type === "shape" || el.type === "bubble") && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.color")}</label>
          <input type="color" value={el.fill} onChange={(e) => patch({ fill: e.target.value } as Partial<CanvasElement>)} />
        </div>
      )}
    </div>
  );
}
