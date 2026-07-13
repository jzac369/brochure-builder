"use client";

import {
  Bold,
  Italic,
  Underline,
  CaseUpper,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Copy,
  Trash2,
  Lock,
  Unlock,
  BringToFront,
  SendToBack,
  ChevronUp,
  ChevronDown,
  Contrast,
} from "lucide-react";
import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { CanvasElement } from "@/lib/types";
import { FONTS } from "@/lib/fonts";

export default function PropertyPanel() {
  const {
    project,
    currentPageIndex,
    selectedElementId,
    updateElement,
    deleteElement,
    duplicateElement,
    toggleLock,
    bringToFront,
    sendToBack,
    moveForward,
    moveBackward,
  } = useEditor();
  const { t } = useI18n();
  const page = project.pages[currentPageIndex];
  const el = page?.elements.find((e) => e.id === selectedElementId);

  if (!el) {
    return (
      <div className="w-64 shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 p-3 text-sm text-slate-400">
        {t("editor.properties")}
      </div>
    );
  }

  const patch = (p: Partial<CanvasElement>) => updateElement(el.id, p);

  return (
    <div className="w-64 shrink-0 overflow-y-auto border-l border-slate-200 bg-slate-50 p-3">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">{t("editor.properties")}</span>
        <div className="flex gap-1">
          <button className="icon-btn" title={t("editor.duplicate")} onClick={() => duplicateElement(el.id)}>
            <Copy size={16} />
          </button>
          <button className="icon-btn" title={el.locked ? t("editor.unlock") : t("editor.lock")} onClick={() => toggleLock(el.id)}>
            {el.locked ? <Lock size={16} /> : <Unlock size={16} />}
          </button>
          <button className="icon-btn text-red-500" title={t("editor.delete")} onClick={() => deleteElement(el.id)}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-1">
        <button className="icon-btn" title={t("editor.bringFront")} onClick={() => bringToFront(el.id)}>
          <BringToFront size={16} />
        </button>
        <button className="icon-btn" title={t("editor.forward")} onClick={() => moveForward(el.id)}>
          <ChevronUp size={16} />
        </button>
        <button className="icon-btn" title={t("editor.backward")} onClick={() => moveBackward(el.id)}>
          <ChevronDown size={16} />
        </button>
        <button className="icon-btn" title={t("editor.sendBack")} onClick={() => sendToBack(el.id)}>
          <SendToBack size={16} />
        </button>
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

      {(el.type === "text" || el.type === "bubble") && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.font")}</label>
          <select
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={el.fontFamily}
            onChange={(e) => patch({ fontFamily: e.target.value } as Partial<CanvasElement>)}
          >
            {FONTS.map((f) => (
              <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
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

      {(el.type === "text" || el.type === "bubble") && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.color")}</label>
          <input type="color" value={el.color} onChange={(e) => patch({ color: e.target.value } as Partial<CanvasElement>)} />
        </div>
      )}

      {el.type === "text" && (
        <>
          <div className="mb-3 flex gap-1">
            <button className={`icon-btn ${el.bold ? "active" : ""}`} onClick={() => patch({ bold: !el.bold } as Partial<CanvasElement>)}>
              <Bold size={16} />
            </button>
            <button className={`icon-btn ${el.italic ? "active" : ""}`} onClick={() => patch({ italic: !el.italic } as Partial<CanvasElement>)}>
              <Italic size={16} />
            </button>
            <button className={`icon-btn ${el.underline ? "active" : ""}`} onClick={() => patch({ underline: !el.underline } as Partial<CanvasElement>)}>
              <Underline size={16} />
            </button>
            <button className={`icon-btn ${el.uppercase ? "active" : ""}`} title={t("editor.uppercase")} onClick={() => patch({ uppercase: !el.uppercase } as Partial<CanvasElement>)}>
              <CaseUpper size={16} />
            </button>
          </div>

          <div className="mb-3 flex gap-1">
            {(["left", "center", "right"] as const).map((a) => (
              <button key={a} className={`icon-btn ${el.align === a ? "active" : ""}`} onClick={() => patch({ align: a } as Partial<CanvasElement>)}>
                {a === "left" ? <AlignLeft size={16} /> : a === "center" ? <AlignCenter size={16} /> : <AlignRight size={16} />}
              </button>
            ))}
            {(["top", "middle", "bottom"] as const).map((a) => (
              <button key={a} className={`icon-btn ${el.verticalAlign === a ? "active" : ""}`} title={t("editor.verticalAlign")} onClick={() => patch({ verticalAlign: a } as Partial<CanvasElement>)}>
                {a === "top" ? <AlignStartVertical size={16} /> : a === "middle" ? <AlignCenterVertical size={16} /> : <AlignEndVertical size={16} />}
              </button>
            ))}
          </div>

          <div className="mb-3">
            <label className="mb-1 block text-xs text-slate-500">{t("editor.letterSpacing")}</label>
            <input
              type="range"
              min={-2}
              max={20}
              value={el.letterSpacing}
              onChange={(e) => patch({ letterSpacing: Number(e.target.value) } as Partial<CanvasElement>)}
              className="w-full"
            />
          </div>

          <div className="mb-3">
            <label className="mb-1 block text-xs text-slate-500">{t("editor.lineHeight")}</label>
            <input
              type="range"
              min={0.8}
              max={2.5}
              step={0.1}
              value={el.lineHeight}
              onChange={(e) => patch({ lineHeight: Number(e.target.value) } as Partial<CanvasElement>)}
              className="w-full"
            />
          </div>
        </>
      )}

      {(el.type === "shape" || el.type === "bubble") && (
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-500">{t("editor.color")}</label>
          <input type="color" value={el.fill} onChange={(e) => patch({ fill: e.target.value } as Partial<CanvasElement>)} />
        </div>
      )}

      {el.type === "image" && (
        <div className="mb-3 flex items-center gap-2">
          <button className={`icon-btn ${el.grayscale ? "active" : ""}`} title={t("editor.grayscale")} onClick={() => patch({ grayscale: !el.grayscale } as Partial<CanvasElement>)}>
            <Contrast size={16} />
          </button>
          <span className="text-xs text-slate-500">{t("editor.grayscale")}</span>
        </div>
      )}

      <div className="mb-3">
        <label className="mb-1 block text-xs text-slate-500">{t("editor.opacity")}</label>
        <input
          type="range"
          min={0.1}
          max={1}
          step={0.05}
          value={el.opacity}
          onChange={(e) => patch({ opacity: Number(e.target.value) } as Partial<CanvasElement>)}
          className="w-full"
        />
      </div>

      <div className="mb-1 grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs text-slate-500">W</label>
          <input
            type="number"
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={Math.round(el.width)}
            onChange={(e) => patch({ width: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">H</label>
          <input
            type="number"
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={Math.round(el.height)}
            onChange={(e) => patch({ height: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">X</label>
          <input
            type="number"
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={Math.round(el.x)}
            onChange={(e) => patch({ x: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-500">Y</label>
          <input
            type="number"
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={Math.round(el.y)}
            onChange={(e) => patch({ y: Number(e.target.value) })}
          />
        </div>
        <div className="col-span-2">
          <label className="mb-1 block text-xs text-slate-500">°</label>
          <input
            type="number"
            className="w-full rounded border border-slate-300 p-1 text-sm"
            value={Math.round(el.rotation)}
            onChange={(e) => patch({ rotation: Number(e.target.value) })}
          />
        </div>
      </div>
    </div>
  );
}
