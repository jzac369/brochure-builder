"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCheck, X } from "lucide-react";
import { useEditor } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { generateEditableHtml, parseEditableHtml } from "@/lib/htmlCode";

export default function CodeView({ onClose }: { onClose: () => void }) {
  const { project, loadProject } = useEditor();
  const { t } = useI18n();
  const [code, setCode] = useState(() => generateEditableHtml(project));
  const [previewSrc, setPreviewSrc] = useState(code);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setPreviewSrc(code), 400);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [code]);

  const apply = () => {
    const parsed = parseEditableHtml(code);
    if (!parsed) {
      alert("Kód sa nepodarilo spracovať — skontroluj, či štruktúra .bb-page / .bb-el ostala zachovaná.");
      return;
    }
    loadProject(parsed);
    onClose();
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex w-1/2 flex-col border-r border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">
          <span className="text-xs font-medium text-slate-500">HTML</span>
          <div className="flex gap-1">
            <button className="icon-btn" title={t("editor.applyCode")} onClick={apply}>
              <CheckCheck size={16} />
            </button>
            <button className="icon-btn" title={t("editor.closeCode")} onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="flex-1 resize-none bg-slate-900 p-3 font-mono text-xs text-slate-100 outline-none"
        />
      </div>
      <div className="flex w-1/2 flex-col">
        <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5">
          <span className="text-xs font-medium text-slate-500">{t("editor.codePreview")}</span>
        </div>
        <iframe title="preview" srcDoc={previewSrc} className="flex-1 bg-slate-100" />
      </div>
    </div>
  );
}
