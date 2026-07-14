"use client";

import { useRef, useState } from "react";
import {
  Type,
  ImageIcon,
  Square,
  MessageCircle,
  Undo2,
  Redo2,
  FileDown,
  FileCode,
  ImageDown,
  Printer,
  Save,
  FolderOpen,
  FilePlus,
  Coffee,
  Heading1,
  Pilcrow,
  Quote,
  Hash,
  Star,
  Heart,
  ArrowRight,
  Check,
  Sparkles,
  Code2,
} from "lucide-react";
import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { newId } from "@/lib/id";
import { CanvasElement } from "@/lib/types";
import { exportProjectToJson, importHtmlFile } from "@/lib/export";

function ToolButton({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="toolbtn"
    >
      {icon}
    </button>
  );
}

export default function Toolbar({
  onExportPdf,
  onExportHtml,
  onExportPng,
  onPrint,
  onToggleCode,
  codeViewActive,
}: {
  onExportPdf: () => void;
  onExportHtml: () => void;
  onExportPng: () => void;
  onPrint: () => void;
  onToggleCode: () => void;
  codeViewActive: boolean;
}) {
  const { addElement, undo, redo, canUndo, canRedo, project, loadProject, setProjectName } = useEditor();
  const { t, lang, setLang } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectInputRef = useRef<HTMLInputElement>(null);
  const htmlInputRef = useRef<HTMLInputElement>(null);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [iconsOpen, setIconsOpen] = useState(false);

  const addText = (
    text = "Nový text",
    fontSize = 22,
    opts: Partial<CanvasElement> = {}
  ) =>
    addElement({
      id: newId(),
      type: "text",
      x: 80,
      y: 80,
      width: 320,
      height: fontSize * 1.6,
      rotation: 0,
      opacity: 1,
      locked: false,
      text,
      fontSize,
      fontFamily: "Georgia, serif",
      color: "#1f2937",
      align: "left",
      verticalAlign: "top",
      bold: false,
      italic: false,
      underline: false,
      uppercase: false,
      letterSpacing: 0,
      lineHeight: 1.3,
      ...opts,
    } as CanvasElement);

  const addShape = () =>
    addElement({
      id: newId(),
      type: "shape",
      x: 100,
      y: 100,
      width: 160,
      height: 160,
      rotation: 0,
      opacity: 1,
      locked: false,
      shape: "rect",
      fill: "#93c5fd",
      stroke: "transparent",
    });

  const addIconShape = (shape: "star" | "heart" | "arrow" | "check") =>
    addElement({
      id: newId(),
      type: "shape",
      x: 100,
      y: 100,
      width: 100,
      height: 100,
      rotation: 0,
      opacity: 1,
      locked: false,
      shape,
      fill: "#f59e0b",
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
      opacity: 1,
      locked: false,
      text: "Text v bubline",
      fill: "#fef3c7",
      stroke: "#92400e",
      fontSize: 16,
      fontFamily: "Arial, sans-serif",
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
        opacity: 1,
        locked: false,
        grayscale: false,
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

  const handleOpenHtml = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const { project: imported, mode } = await importHtmlFile(file);
    if (!imported) {
      alert("V tomto HTML súbore sa nenašiel žiadny obsah na import.");
      return;
    }
    loadProject(imported);
    if (mode === "generic") {
      alert(
        "Súbor bol automaticky rozobraný na nadpisy, odseky a obrázky. Rozloženie a štýly nemusia byť úplne identické s originálom, ale všetko je plne editovateľné."
      );
    } else if (mode === "images") {
      alert(
        "Súbor sa nepodarilo rozobrať na text, importoval sa ako obrázky na pozadí jednotlivých stránok. Nové prvky môžeš pridávať navrch."
      );
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-3 py-2">
      <input
        value={project.name}
        onChange={(e) => setProjectName(e.target.value)}
        className="mr-2 w-40 rounded-md border border-transparent bg-slate-50 px-2 py-1 text-sm font-medium text-slate-700 hover:border-slate-200 focus:border-indigo-300 focus:outline-none"
      />
      <div className="toolbar-sep" />

      <ToolButton icon={<Type size={18} />} label={t("editor.addText")} onClick={() => addText()} />
      <ToolButton icon={<ImageIcon size={18} />} label={t("editor.addImage")} onClick={() => fileInputRef.current?.click()} />
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
      <ToolButton icon={<Square size={18} />} label={t("editor.addShape")} onClick={addShape} />
      <ToolButton icon={<MessageCircle size={18} />} label={t("editor.addBubble")} onClick={addBubble} />

      <div className="relative">
        <ToolButton icon={<Hash size={18} />} label={t("editor.presets")} onClick={() => setPresetsOpen((v) => !v)} />
        {presetsOpen && (
          <div className="absolute left-0 top-10 z-10 flex w-48 flex-col rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
            <button className="preset-item" onClick={() => { addText("Nadpis", 36, { bold: true }); setPresetsOpen(false); }}>
              <Heading1 size={16} /> {t("editor.presetHeading")}
            </button>
            <button className="preset-item" onClick={() => { addText("Krátky odsek textu, ktorý môžeš upraviť podľa potreby.", 16); setPresetsOpen(false); }}>
              <Pilcrow size={16} /> {t("editor.presetParagraph")}
            </button>
            <button className="preset-item" onClick={() => { addText("„Krásny citát alebo motto.“", 20, { italic: true, align: "center" }); setPresetsOpen(false); }}>
              <Quote size={16} /> {t("editor.presetQuote")}
            </button>
          </div>
        )}
      </div>

      <div className="relative">
        <ToolButton icon={<Sparkles size={18} />} label={t("editor.icons")} onClick={() => setIconsOpen((v) => !v)} />
        {iconsOpen && (
          <div className="absolute left-0 top-10 z-10 grid w-40 grid-cols-4 gap-1 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
            <button className="icon-btn" onClick={() => { addIconShape("star"); setIconsOpen(false); }}>
              <Star size={18} />
            </button>
            <button className="icon-btn" onClick={() => { addIconShape("heart"); setIconsOpen(false); }}>
              <Heart size={18} />
            </button>
            <button className="icon-btn" onClick={() => { addIconShape("arrow"); setIconsOpen(false); }}>
              <ArrowRight size={18} />
            </button>
            <button className="icon-btn" onClick={() => { addIconShape("check"); setIconsOpen(false); }}>
              <Check size={18} />
            </button>
          </div>
        )}
      </div>

      <div className="toolbar-sep" />
      <ToolButton icon={<Undo2 size={18} />} label={t("editor.undo")} onClick={undo} disabled={!canUndo} />
      <ToolButton icon={<Redo2 size={18} />} label={t("editor.redo")} onClick={redo} disabled={!canRedo} />

      <div className="toolbar-sep" />
      <ToolButton icon={<FolderOpen size={18} />} label={t("editor.openHtml")} onClick={() => htmlInputRef.current?.click()} />
      <input ref={htmlInputRef} type="file" accept=".html,.htm" className="hidden" onChange={handleOpenHtml} />
      <ToolButton icon={<Save size={18} />} label={t("editor.save")} onClick={() => exportProjectToJson(project)} />
      <ToolButton icon={<FilePlus size={18} />} label={t("editor.load")} onClick={() => projectInputRef.current?.click()} />
      <input ref={projectInputRef} type="file" accept="application/json" className="hidden" onChange={handleLoadProject} />

      <div className="toolbar-sep" />
      <ToolButton icon={<FileDown size={18} />} label={t("editor.exportPdf")} onClick={onExportPdf} />
      <ToolButton icon={<FileCode size={18} />} label={t("editor.exportHtml")} onClick={onExportHtml} />
      <ToolButton icon={<ImageDown size={18} />} label={t("editor.exportPng")} onClick={onExportPng} />
      <ToolButton icon={<Printer size={18} />} label={t("editor.print")} onClick={onPrint} />

      <div className="toolbar-sep" />
      <button title={t("editor.codeView")} onClick={onToggleCode} className={`toolbtn ${codeViewActive ? "active" : ""}`}>
        <Code2 size={18} />
      </button>

      <div className="ml-auto flex items-center gap-2">
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as "sk" | "en")}
          className="rounded-md border border-slate-200 px-2 py-1 text-sm"
        >
          <option value="sk">SK</option>
          <option value="en">EN</option>
        </select>
        <a
          href="https://www.buymeacoffee.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-md bg-amber-400 px-3 py-1.5 text-sm font-medium text-amber-950 hover:bg-amber-300"
        >
          <Coffee size={16} /> {t("coffee")}
        </a>
      </div>
    </div>
  );
}
