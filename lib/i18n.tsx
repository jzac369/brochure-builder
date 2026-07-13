"use client";

import { createContext, useContext, useState, ReactNode } from "react";

export type Lang = "sk" | "en";

const dict: Record<Lang, Record<string, string>> = {
  sk: {
    "app.title": "Brožúrka Builder",
    "home.tagline": "Vytvorte krásnu brožúrku alebo booklet zadarmo, priamo v prehliadači.",
    "home.chooseTemplate": "Vyberte si šablónu",
    "home.blank": "Začať s prázdnou stránkou",
    "home.useTemplate": "Použiť šablónu",
    "editor.pages": "Stránky",
    "editor.addPage": "Pridať stránku",
    "editor.addText": "Text",
    "editor.addImage": "Obrázok",
    "editor.addShape": "Tvar",
    "editor.addBubble": "Bublina",
    "editor.undo": "Späť",
    "editor.redo": "Dopredu",
    "editor.exportPdf": "Export PDF",
    "editor.exportHtml": "Export HTML",
    "editor.save": "Uložiť projekt",
    "editor.load": "Nahrať projekt",
    "editor.properties": "Vlastnosti",
    "editor.color": "Farba",
    "editor.fontSize": "Veľkosť písma",
    "editor.font": "Font",
    "editor.delete": "Zmazať",
    "editor.duplicate": "Duplikovať",
    "editor.autosaved": "Automaticky uložené",
    "coffee": "Kúp mi kávu",
    "template.seniorWorkshop": "Workshop pre seniorov",
    "template.corporateTraining": "Firemné školenie",
    "template.communityEvent": "Komunitné podujatie",
    "template.wellness": "Zdravie a wellness",
    "template.travelGuide": "Turistický sprievodca",
    "template.productCatalog": "Produktový katalóg",
    "template.restaurantMenu": "Reštauračné menu",
    "template.wedding": "Svadobná brožúrka",
    "template.nonprofit": "Neziskovka",
    "template.minimal": "Minimalistický",
  },
  en: {
    "app.title": "Brochure Builder",
    "home.tagline": "Create a beautiful brochure or booklet for free, right in your browser.",
    "home.chooseTemplate": "Choose a template",
    "home.blank": "Start from a blank page",
    "home.useTemplate": "Use template",
    "editor.pages": "Pages",
    "editor.addPage": "Add page",
    "editor.addText": "Text",
    "editor.addImage": "Image",
    "editor.addShape": "Shape",
    "editor.addBubble": "Bubble",
    "editor.undo": "Undo",
    "editor.redo": "Redo",
    "editor.exportPdf": "Export PDF",
    "editor.exportHtml": "Export HTML",
    "editor.save": "Save project",
    "editor.load": "Load project",
    "editor.properties": "Properties",
    "editor.color": "Color",
    "editor.fontSize": "Font size",
    "editor.font": "Font",
    "editor.delete": "Delete",
    "editor.duplicate": "Duplicate",
    "editor.autosaved": "Autosaved",
    "coffee": "Buy me a coffee",
    "template.seniorWorkshop": "Senior Workshop",
    "template.corporateTraining": "Corporate Training",
    "template.communityEvent": "Community Event",
    "template.wellness": "Health & Wellness",
    "template.travelGuide": "Travel Guide",
    "template.productCatalog": "Product Catalog",
    "template.restaurantMenu": "Restaurant Menu",
    "template.wedding": "Wedding Booklet",
    "template.nonprofit": "Nonprofit",
    "template.minimal": "Minimal",
  },
};

interface I18nContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("sk");
  const t = (key: string) => dict[lang][key] ?? key;
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
