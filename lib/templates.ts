import { newId } from "./id";
import { Project, Page } from "./types";

const W = 794; // A4 @ 96dpi
const H = 1123;

function textEl(x: number, y: number, width: number, text: string, fontSize: number, color: string, opts: Partial<{ bold: boolean; align: "left" | "center" | "right"; fontFamily: string }> = {}) {
  return {
    id: newId(),
    type: "text" as const,
    x, y, width, height: fontSize * 1.4, rotation: 0, opacity: 1, locked: false,
    text, fontSize, fontFamily: opts.fontFamily ?? "Georgia, serif",
    color, align: opts.align ?? "left", verticalAlign: "top" as const,
    bold: opts.bold ?? false, italic: false, underline: false, uppercase: false,
    letterSpacing: 0, lineHeight: 1.3,
  };
}

function shapeEl(x: number, y: number, width: number, height: number, shape: "rect" | "circle" | "triangle" | "line" | "star" | "heart" | "arrow" | "check", fill: string, stroke = "transparent") {
  return { id: newId(), type: "shape" as const, x, y, width, height, rotation: 0, opacity: 1, locked: false, shape, fill, stroke };
}

function bubbleEl(x: number, y: number, width: number, height: number, text: string, fill: string, color = "#1f2937") {
  return {
    id: newId(), type: "bubble" as const, x, y, width, height, rotation: 0, opacity: 1, locked: false,
    text, fill, stroke: "#1f2937", fontSize: 18, fontFamily: "Arial, sans-serif", color,
  };
}

function page(background: string, elements: Page["elements"]): Page {
  return { id: newId(), background, backgroundImage: null, elements };
}

export interface TemplateMeta {
  id: string;
  nameKey: string;
  thumbnailColor: string;
  build: () => Project;
}

function makeProject(name: string, pages: Page[]): Project {
  return { id: newId(), name, pageWidth: W, pageHeight: H, pages };
}

export const templates: TemplateMeta[] = [
  {
    id: "senior-workshop",
    nameKey: "template.seniorWorkshop",
    thumbnailColor: "#2f6f4f",
    build: () =>
      makeProject("Workshop pre seniorov", [
        page("#f4efe4", [
          shapeEl(0, 0, W, 260, "rect", "#2f6f4f"),
          textEl(60, 90, W - 120, "Workshop pre seniorov", 44, "#ffffff", { bold: true, align: "center" }),
          textEl(60, 160, W - 120, "Objavte svet moderných technológií spolu s nami", 20, "#e8f3ec", { align: "center" }),
          bubbleEl(90, 320, 260, 150, "Vitajte!", "#ffffff"),
          textEl(90, 520, W - 180, "V tomto workshope sa naučíte základy používania smartfónu, internetu a komunikačných aplikácií krok za krokom, jednoducho a bez stresu.", 18, "#33342e"),
        ]),
        page("#ffffff", [
          textEl(60, 60, W - 120, "Program stretnutia", 30, "#2f6f4f", { bold: true }),
          shapeEl(60, 120, W - 120, 4, "rect", "#2f6f4f"),
          textEl(60, 160, W - 120, "1. Úvod a zoznámenie\n2. Základy smartfónu\n3. Prestávka s občerstvením\n4. Internet a bezpečnosť\n5. Otázky a odpovede", 20, "#33342e"),
        ]),
      ]),
  },
  {
    id: "corporate-training",
    nameKey: "template.corporateTraining",
    thumbnailColor: "#1d4ed8",
    build: () =>
      makeProject("Firemné školenie", [
        page("#f8fafc", [
          shapeEl(0, 0, W, H, "rect", "#0f172a"),
          textEl(60, 400, W - 120, "Firemné školenie", 48, "#ffffff", { bold: true, align: "center" }),
          textEl(60, 470, W - 120, "Rozvoj zručností pre váš tím", 22, "#93c5fd", { align: "center" }),
        ]),
        page("#ffffff", [
          textEl(60, 60, W - 120, "Ciele školenia", 28, "#1d4ed8", { bold: true }),
          bubbleEl(60, 130, 320, 140, "Zlepšiť komunikáciu", "#dbeafe", "#1d4ed8"),
          bubbleEl(420, 130, 320, 140, "Zvýšiť produktivitu", "#dbeafe", "#1d4ed8"),
        ]),
      ]),
  },
  {
    id: "community-event",
    nameKey: "template.communityEvent",
    thumbnailColor: "#ea580c",
    build: () =>
      makeProject("Komunitné podujatie", [
        page("#fff7ed", [
          shapeEl(0, 0, W, 200, "rect", "#ea580c"),
          textEl(60, 70, W - 120, "Susedské stretnutie", 40, "#ffffff", { bold: true, align: "center" }),
          shapeEl(W / 2 - 80, 240, 160, 160, "circle", "#fed7aa"),
          textEl(60, 450, W - 120, "Príďte medzi nás na deň plný zábavy, hudby a dobrého jedla!", 20, "#7c2d12", { align: "center" }),
        ]),
      ]),
  },
  {
    id: "wellness",
    nameKey: "template.wellness",
    thumbnailColor: "#0d9488",
    build: () =>
      makeProject("Zdravie a wellness", [
        page("#f0fdfa", [
          textEl(60, 60, W - 120, "Cesta k zdraviu", 40, "#0d9488", { bold: true }),
          shapeEl(60, 140, W - 120, 300, "rect", "#ccfbf1"),
          textEl(90, 170, W - 180, "Praktické rady pre lepší spánok, výživu a pohyb v každom veku.", 20, "#134e4a"),
        ]),
      ]),
  },
  {
    id: "travel-guide",
    nameKey: "template.travelGuide",
    thumbnailColor: "#0369a1",
    build: () =>
      makeProject("Turistický sprievodca", [
        page("#f0f9ff", [
          shapeEl(0, 0, W, 320, "rect", "#0369a1"),
          textEl(60, 120, W - 120, "Objavte okolie", 44, "#ffffff", { bold: true, align: "center" }),
          textEl(60, 380, W - 120, "Top 5 miest, ktoré musíte navštíviť", 22, "#0c4a6e", { align: "center" }),
        ]),
      ]),
  },
  {
    id: "product-catalog",
    nameKey: "template.productCatalog",
    thumbnailColor: "#7c3aed",
    build: () =>
      makeProject("Produktový katalóg", [
        page("#faf5ff", [
          textEl(60, 50, W - 120, "Katalóg produktov", 34, "#7c3aed", { bold: true }),
          shapeEl(60, 130, 320, 380, "rect", "#ede9fe"),
          shapeEl(414, 130, 320, 380, "rect", "#ede9fe"),
        ]),
      ]),
  },
  {
    id: "restaurant-menu",
    nameKey: "template.restaurantMenu",
    thumbnailColor: "#b91c1c",
    build: () =>
      makeProject("Reštauračné menu", [
        page("#fffbeb", [
          textEl(60, 60, W - 120, "Naše menu", 42, "#b91c1c", { align: "center", bold: true }),
          shapeEl(200, 150, W - 400, 4, "rect", "#b91c1c"),
          textEl(90, 200, W - 180, "Predjedlá\nPolievky\nHlavné jedlá\nDezerty", 22, "#451a03"),
        ]),
      ]),
  },
  {
    id: "wedding",
    nameKey: "template.wedding",
    thumbnailColor: "#db2777",
    build: () =>
      makeProject("Svadobná brožúrka", [
        page("#fdf2f8", [
          textEl(60, 420, W - 120, "Náš veľký deň", 46, "#db2777", { align: "center", bold: true, fontFamily: "Georgia, serif" }),
          textEl(60, 490, W - 120, "Pozývame vás osláviť s nami", 20, "#831843", { align: "center" }),
        ]),
      ]),
  },
  {
    id: "nonprofit",
    nameKey: "template.nonprofit",
    thumbnailColor: "#15803d",
    build: () =>
      makeProject("Neziskovka", [
        page("#f0fdf4", [
          shapeEl(0, 0, W, 220, "rect", "#15803d"),
          textEl(60, 80, W - 120, "Pomôžte s nami", 38, "#ffffff", { bold: true, align: "center" }),
          textEl(60, 260, W - 120, "Každý príspevok mení životy. Ďakujeme, že ste súčasťou.", 20, "#14532d", { align: "center" }),
        ]),
      ]),
  },
  {
    id: "minimal",
    nameKey: "template.minimal",
    thumbnailColor: "#334155",
    build: () =>
      makeProject("Minimalistický", [
        page("#ffffff", [
          textEl(60, 480, W - 120, "Názov brožúrky", 40, "#0f172a", { align: "center" }),
          shapeEl(W / 2 - 30, 560, 60, 3, "rect", "#0f172a"),
        ]),
      ]),
  },
];
