"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { templates } from "@/lib/templates";

export default function Home() {
  const { t, lang, setLang } = useI18n();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">{t("app.title")}</h1>
        <div className="flex items-center gap-3">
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

      <p className="mb-8 max-w-2xl text-slate-600">{t("home.tagline")}</p>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-700">{t("home.chooseTemplate")}</h2>
        <Link href="/editor" className="btn">
          {t("home.blank")}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {templates.map((tpl) => (
          <Link
            key={tpl.id}
            href={`/editor?template=${tpl.id}`}
            className="group overflow-hidden rounded-lg border border-slate-200 shadow-sm transition hover:shadow-md"
          >
            <div className="flex h-32 items-end p-3" style={{ background: tpl.thumbnailColor }}>
              <span className="text-sm font-medium text-white/90">{t(tpl.nameKey)}</span>
            </div>
            <div className="flex items-center justify-between bg-white px-3 py-2">
              <span className="text-sm text-slate-700">{t(tpl.nameKey)}</span>
              <span className="text-xs text-blue-600 group-hover:underline">{t("home.useTemplate")}</span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
