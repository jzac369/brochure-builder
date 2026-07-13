"use client";

import { useRef } from "react";
import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { newId } from "@/lib/id";
import { CanvasElement } from "@/lib/types";
import { exportProjectToJson } from "@/lib/export";

export default function Toolbar({ onExportPdf, onExportHtml }: { onExportPdf: () => void; onExportHtml: () => void }) {
  const { addElement, undo, redo, canUndo, canRedo, project, loadProject, lastSavedAt } = useEditor();
  const { t, lang, setLang } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);

  const addText = () =>
    addElement({
      id: newId(),
      type: "text",
      x: 80,
      y: 80,
      width: 300,
      height: 40,
      rotation: 0,
      text: "Nový text",
      fontSize: 22,
      fontFamily: "Georgia, serif",
      color: "#1f2937",
      align: "left",
      bold: false,
      italic: false,
    });

  const addShape = () =>
    addElement({
      id: newId(),
      type: "shape",
      x: 100,
      y: 100,
      width: 160,
      height: 160,
      rotation: 0,
      shape: "rect",
      fill: "#93c5fd",
      stroke: "transparent",
    });

  const addBubble = () =>
    addElement({
      id: newId(),
      type: "bubble",
      x: 100,
      y: 100,
      width: 220,
      height: 120,
      rotation: 0,
      text: "Text v bubline",
      fill: "#fef3c7",
      stroke: "#92400e",
      fontSize: 16,
      color: "#92400e",
    });

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      addElement({
        id: newId(),
        type: "image",
        x: 100,
        y: 100,
        width: 240,
        height: 180,
        rotation: 0,
        src: reader.result as string,
      } as CanvasElement);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleLoadProject = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        loadProject(JSON.parse(reader.result as string));
      } catch {
        alert("Neplatný súbor projektu");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2">
      <button className="btn" onClick={addText}>{t("editor.addText")}</button>
      <button className="btn" onClick={() => fileInputRef.current?.click()}>{t("editor.addImage")}</button>
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
      <button className="btn" onClick={addShape}>{t("editor.addShape")}</button>
      <button className="btn" onClick={addBubble}>{t("editor.addBubble")}</button>
      <div className="mx-2 h-6 w-px bg-slate-200" />
      <button className="btn" disabled={!canUndo} onClick={undo}>{t("editor.undo")}</button>
      <button className="btn" disabled={!canRedo} onClick={redo}>{t("editor.redo")}</button>
      <div className="mx-2 h-6 w-px bg-slate-200" />
      <button className="btn" onClick={onExportPdf}>{t("editor.exportPdf")}</button>
      <button className="btn" onClick={onExportHtml}>{t("editor.exportHtml")}</button>
      <button className="btn" onClick={() => exportProjectToJson(project)}>{t("editor.save")}</button>
      <button className="btn" onClick={() => projectInputRef.current?.click()}>{t("editor.load")}</button>
      <input ref={projectInputRef} type="file" accept="application/json" className="hidden" onChange={handleLoadProject} />
      <span className="ml-2 text-xs text-slate-400">{lastSavedAt ? t("editor.autosaved") : ""}</span>
      <div className="ml-auto flex items-center gap-3">
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as "sk" | "en")}
          className="rounded border border-slate-300 px-2 py-1 text-sm"
        >
          <option value="sk">SK</option>
          <option value="en">EN</option>
        </select>
        <a
          href="https://www.buymeacoffee.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded bg-amber-400 px-3 py-1.5 text-sm font-medium text-amber-950 hover:bg-amber-300"
        >
          ☕ {t("coffee")}
        </a>
      </div>
    </div>
  );
}
